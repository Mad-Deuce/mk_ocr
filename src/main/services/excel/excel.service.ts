import winax from 'winax'
import { ExcelScalar, Specification, SpecificationRecord } from '../../shared/types/excel.types'

interface IExcelService {
  // getSpecificationWorksheet(): winax.Object
}

export class ExcelService implements IExcelService {
  private static WORKBOOK_NAME_TEMPLATE = 'Строки спецификации'
  private static WORKSHEET_NAME_TEMPLATE = 'Снимок экрана'

  // Don't hammer COM (and possibly spawn Excel) on every scan tick after a failure
  private static INIT_RETRY_COOLDOWN_MS = 5000

  private static excel: winax.Object | undefined
  private static workbook: winax.Object | undefined
  private static specificationWorksheet: winax.Object | undefined

  private static specification: Specification | undefined
  private static lastInitAttempt = 0
  private static lastInitError: Error | undefined

  /**
   * Lazily connects to the running Excel and loads the specification.
   * Safe to call repeatedly: does nothing once loaded, and after a failure
   * rethrows the last error until the cooldown passes.
   */
  public static ensureInitialized(): void {
    if (this.specification) return

    const now = Date.now()
    if (this.lastInitError && now - this.lastInitAttempt < this.INIT_RETRY_COOLDOWN_MS) {
      throw this.lastInitError
    }
    this.lastInitAttempt = now

    try {
      this.initExcelService()
      this.lastInitError = undefined
    } catch (error) {
      this.dispose()
      this.lastInitError = error instanceof Error ? error : new Error(String(error))
      throw this.lastInitError
    }
  }

  public static initExcelService(): void {
    if (!this.workbook) {
      this.openWorkbook()
    }

    if (!this.specificationWorksheet) {
      const worksheets = this.workbook!.Worksheets
      try {
        this.specificationWorksheet = worksheets.Item(this.WORKSHEET_NAME_TEMPLATE)
      } finally {
        this.releaseRefs(worksheets)
      }
    }

    this.specification = this.createSpecification()
  }

  public static findRecordByPosition(position: ExcelScalar): SpecificationRecord | undefined {
    return this.specification?.values.find((value) => value.position === position)
  }

  /**
   * Releases every COM reference held by this service.
   * Never quits Excel: the instance belongs to the user.
   */
  public static dispose(): void {
    this.releaseRefs(this.specificationWorksheet, this.workbook, this.excel)
    this.specificationWorksheet = undefined
    this.workbook = undefined
    this.excel = undefined
    this.specification = undefined
  }

  private static releaseRefs(...objects: (winax.Object | undefined)[]): void {
    const alive = objects.filter(Boolean)
    if (!alive.length) return
    try {
      winax.release(...alive)
    } catch {
      // object may already be disconnected
    }
  }

  private static openWorkbook(): void {
    // Connecting to existing Excel. NOTE: if none is found in the ROT,
    // winax silently starts a NEW hidden instance — handled below.
    const excel = new winax.Object('Excel.Application', { activate: true })
    ExcelService.excel = excel

    // Excel started via COM (not by the user) has UserControl = false and is invisible
    if (!excel.UserControl && !excel.Visible) {
      ExcelService.quitOwnedExcel()
      throw new Error(
        `Running Excel not found. Open "${ExcelService.WORKBOOK_NAME_TEMPLATE}..." in Excel first. ` +
          'If it is already open: click on another window once (Excel registers itself only after ' +
          'losing focus), check that no hidden EXCEL.EXE is running, and that this app and Excel ' +
          'run with the same privileges.'
      )
    }

    const workbooks = excel.Workbooks
    const openNames: string[] = []

    try {
      // Find first workbook by name template
      for (let i = 1; i <= workbooks.Count; i++) {
        const workbook = workbooks.Item(i)
        const name = String(workbook.Name)

        if (name.toLowerCase().startsWith(ExcelService.WORKBOOK_NAME_TEMPLATE.toLowerCase())) {
          ExcelService.workbook = workbook
          break
        }

        openNames.push(name)
        ExcelService.releaseRefs(workbook)
      }

      if (!ExcelService.workbook) {
        // Files opened in Protected View are NOT part of the Workbooks collection
        const pvNames: string[] = []
        try {
          const pvw = excel.ProtectedViewWindows
          for (let i = 1; i <= pvw.Count; i++) {
            const window = pvw.Item(i)
            pvNames.push(String(window.Workbook.Name))
            ExcelService.releaseRefs(window)
          }
          ExcelService.releaseRefs(pvw)
        } catch {
          // ProtectedViewWindows may be unavailable in older Excel versions
        }

        const details = [
          `Workbooks in connected Excel: [${openNames.join(', ')}]`,
          pvNames.length
            ? `Opened in Protected View (click "Enable Editing"): [${pvNames.join(', ')}]`
            : ''
        ]
          .filter(Boolean)
          .join('\n')

        throw new Error(
          `Workbook starting with "${ExcelService.WORKBOOK_NAME_TEMPLATE}" not found\n${details}`
        )
      }
    } finally {
      ExcelService.releaseRefs(workbooks)
    }

    console.log('Connected to workbook:', ExcelService.workbook.Name)
  }

  /** Quit an Excel instance that we spawned ourselves. Refs must be released first. */
  private static quitOwnedExcel(): void {
    const excel = ExcelService.excel
    if (!excel) return
    try {
      excel.Quit()
    } catch {
      // ignore
    }
    ExcelService.releaseRefs(excel)
    ExcelService.excel = undefined
  }

  private static createSpecification(): Specification {
    const workbook = this.workbook!
    const worksheet = this.specificationWorksheet!

    const result: Specification = {
      filePath: workbook.FullName,
      sheetName: worksheet.Name,
      values: []
    }

    const cfg = {
      NAME_COLUMN_IDX: 4,
      POSITION_COLUMN_IDX: 5,
      DESIGNATION_COLUMN_IDX: 6,
      TOTAL_QUANTITY_COLUMN_IDX: 9,
      USED_QUANTITY_COLUMN_IDX: 10
    }

    const usedRange = worksheet.UsedRange
    let values: unknown[][]
    try {
      values = usedRange.value() as unknown[][]
    } finally {
      this.releaseRefs(usedRange)
    }

    values.forEach((row, rowNumber) => {
      if (Number(row[cfg.POSITION_COLUMN_IDX])) {
        const record: SpecificationRecord = {
          rowNumber: rowNumber + 1,
          name: row[cfg.NAME_COLUMN_IDX] as ExcelScalar,
          position: row[cfg.POSITION_COLUMN_IDX] as ExcelScalar,
          designation: row[cfg.DESIGNATION_COLUMN_IDX] as ExcelScalar,
          totalQuantity: row[cfg.TOTAL_QUANTITY_COLUMN_IDX] as ExcelScalar,
          usedQuantity: row[cfg.USED_QUANTITY_COLUMN_IDX] as ExcelScalar
        }
        result.values.push(record)
      }
    })

    return result
  }
}
