import { clipboard } from 'electron'
import { SpecificationRecord } from '../../../shared/Excel.types'
import { StepPartType } from '../../../shared/StepPart.types'
import { StepPayload, StepSegment, StepView } from '../../../shared/StepView.types'
import Dictionary from '../dictionary/Dictionary'

type StepPartMap = {
  [StepPartType.Dev]: 'devs'
  [StepPartType.Place]: 'places'
  [StepPartType.Fastener]: 'fasteners'
  [StepPartType.Washer]: 'washers'
}

type IInstallStep = {
  [K in StepPartMap[StepPartType]]: Map<number, SpecificationRecord>
} & {
  isFixationUsed: boolean
  fixationInfo: number
}

export class InstallStep implements IInstallStep {
  public devs: Map<number, SpecificationRecord>
  public places: Map<number, SpecificationRecord>
  public fasteners: Map<number, SpecificationRecord>
  public washers: Map<number, SpecificationRecord>
  public isFixationUsed: boolean
  public fixationInfo: number

  constructor() {
    this.devs = new Map()
    this.places = new Map()
    this.fasteners = new Map()
    this.washers = new Map()
    this.isFixationUsed = false
    this.fixationInfo = 0
  }

  public copyToClipboard = async (): Promise<void> => {
    clipboard.writeText(this.toString())
    console.log('copied to clipboard')
  }

  public addPart = (part: SpecificationRecord, type: StepPartType = StepPartType.Dev): void => {
    if (this.isKeyExists(part.rowNumber)) {
      return
    }
    switch (type) {
      case StepPartType.Dev:
        this.devs.set(part.rowNumber, part)
        break

      case StepPartType.Place:
        this.places.set(part.rowNumber, part)
        break

      case StepPartType.Fastener:
        this.fasteners.set(part.rowNumber, part)
        break

      case StepPartType.Washer:
        this.washers.set(part.rowNumber, part)
        break

      default:
        break
    }
  }

  // Parts are keyed by rowNumber (see addPart), not by position.
  public removePartByRowNumber = (rowNumber: number): void => {
    this.partMaps().forEach((map) => map.delete(rowNumber))
  }

  public setUsedQuantityByRowNumber = (usedQuantity: number, rowNumber: number): void => {
    const map = this.partMaps().find((m) => m.has(rowNumber))
    if (!map) {
      console.log(`Part with rowNumber: ${rowNumber} not exists`)
      return
    }
    // Copy instead of mutating: the stored record is the same object the Excel lookup returned.
    const part = map.get(rowNumber) as SpecificationRecord
    map.set(rowNumber, { ...part, usedQuantity })
  }

  private partMaps = (): Map<number, SpecificationRecord>[] => [
    this.devs,
    this.places,
    this.fasteners,
    this.washers
  ]

  public setIsFixationUsed = (param: boolean): void => {
    this.isFixationUsed = param
  }

  public toString = (): string => {
    if (
      this.devs.size == 0 &&
      this.places.size == 0 &&
      this.fasteners.size == 0 &&
      this.washers.size == 0
    ) {
      return ''
    }

    const ACTION = 'УСТАНОВИТЬ'
    const ACTION_POSTFIX = 'СОГЛ. ЧЕРТ.'
    let actionStr: string = `${ACTION} ${this.partsToStr(this.devs, StepPartType.Dev)}`

    let placeStr: string | null = null
    const PLACE = 'НА'
    if (this.places.size > 0) {
      placeStr = `${PLACE} ${this.partsToStr(this.places, StepPartType.Place)}`
    }
    if (placeStr) {
      actionStr = actionStr.concat(' ', placeStr, ' ', ACTION_POSTFIX)
    } else {
      actionStr = actionStr.concat(' ', ACTION_POSTFIX)
    }

    let fastenStr: string | null = null
    const FASTEN = 'КРЕПИТЬ'
    if (this.fasteners.size > 0) {
      fastenStr = `${FASTEN} ${this.partsToStr(this.fasteners, StepPartType.Fastener)}`
    }
    if (fastenStr) {
      actionStr = actionStr.concat(', ', fastenStr)
    }

    let layStr: string | null = null
    const LAY = 'ПРОЛОЖИТЬ'
    if (this.washers.size > 0) {
      layStr = `${LAY} ${this.partsToStr(this.washers, StepPartType.Washer)}`
    }
    if (layStr) {
      actionStr = actionStr.concat(', ', layStr)
    }

    const FIXATION = `СТОПОРИТЬ СОГЛ. П.${this.fixationInfo} ТТ ЧЕРТ. и ТИ`
    if (this.isFixationUsed) {
      actionStr = actionStr.concat(', ', FIXATION)
    }

    return actionStr.toUpperCase()
  }

  // Same wording as toString(), but as segments the renderer turns into buttons/inputs.
  public toView = (): StepView => {
    const lines: StepView = []
    if (
      this.devs.size == 0 &&
      this.places.size == 0 &&
      this.fasteners.size == 0 &&
      this.washers.size == 0
    ) {
      return lines
    }

    const installLine: StepSegment[] = [
      this.text('УСТАНОВИТЬ '),
      ...this.partsToSegments(this.devs, StepPartType.Dev, true)
    ]
    lines.push(installLine)

    if (this.places.size > 0) {
      lines.push([
        this.text('НА '),
        ...this.partsToSegments(this.places, StepPartType.Place, false),
        this.text(' СОГЛ. ЧЕРТ.')
      ])
    } else {
      installLine.push(this.text(' СОГЛ. ЧЕРТ.'))
    }

    if (this.fasteners.size > 0) {
      lines.push([
        this.text('КРЕПИТЬ '),
        ...this.partsToSegments(this.fasteners, StepPartType.Fastener, true)
      ])
    }

    if (this.washers.size > 0) {
      lines.push([
        this.text('ПРОЛОЖИТЬ '),
        ...this.partsToSegments(this.washers, StepPartType.Washer, true)
      ])
    }

    if (this.isFixationUsed) {
      lines.push([
        this.text('СТОПОРИТЬ СОГЛ. П.'),
        { kind: 'fixationRef', value: this.fixationInfo },
        this.text(' ТТ ЧЕРТ. И ТИ')
      ])
    }

    // Commas between clauses, as in toString(). The НА line continues the
    // УСТАНОВИТЬ sentence, so the first line gets no comma when places exist.
    for (let i = 0; i < lines.length - 1; i++) {
      const nextIsPlaceLine = i === 0 && this.places.size > 0
      if (!nextIsPlaceLine) {
        lines[i].push(this.text(','))
      }
    }

    return lines
  }

  public toPayload = (): StepPayload => ({ text: this.toString(), view: this.toView() })

  private text = (text: string): StepSegment => ({ kind: 'text', text: text.toUpperCase() })

  private partsToSegments = (
    parts: Map<number, SpecificationRecord>,
    partsType: StepPartType,
    withQuantity: boolean
  ): StepSegment[] => {
    const segments: StepSegment[] = []

    this.groupRecordsByName(parts).forEach((records, name) => {
      if (segments.length > 0) {
        segments.push(this.text(', '))
      }
      // Same plural rule as partsToStr()
      const isPlural = records.length > 1 || Number(records[0].position) > 1
      const label = Dictionary.getValue(name, partsType, isPlural) ?? name
      segments.push(this.text(`${label} ПОЗ. `))

      records.forEach((record, i) => {
        if (i > 0) {
          segments.push(this.text(', '))
        }
        const usedQuantity: number = Number(record.usedQuantity) ? Number(record.usedQuantity) : 0
        segments.push({
          kind: 'part',
          withQuantity,
          part: {
            rowNumber: record.rowNumber,
            position: String(record.position ?? ''),
            usedQuantity: Number(record.totalQuantity) - usedQuantity
          }
        })
      })
    })

    return segments
  }

  private groupRecordsByName = (
    parts: Map<number, SpecificationRecord>
  ): Map<string, SpecificationRecord[]> => {
    const DEFAULT_NAME = 'ДЕТАЛЬ'
    const mapByName: Map<string, SpecificationRecord[]> = new Map()
    parts.forEach((v) => {
      const key = v.name ? String(v.name).split(' ', 1).toString() : DEFAULT_NAME
      const entry = mapByName.get(key) ?? []
      entry.push(v)
      mapByName.set(key, entry)
    })
    return mapByName
  }

  private partsToStr = (
    parts: Map<number, SpecificationRecord>,
    partsType: StepPartType
  ): string => {
    const mapByName: Map<string, number[]> = this.convertMap(parts)

    let result: string = ''
    const POSITION_PREFIX = 'ПОЗ.'
    mapByName.forEach((v, k) => {
      if (result != '') {
        result = result.concat(', ')
      }
      const isPlural = v.length > 1 || v[0] > 1
      result = result.concat(Dictionary.getValue(k, partsType, isPlural) ?? k)
      result = result.concat(' ', POSITION_PREFIX)
      result = result.concat(' ', v.join(', '))
    })

    return result
  }

  private convertMap = (parts: Map<number, SpecificationRecord>): Map<string, number[]> => {
    const DEFAULT_NAME = 'ДЕТАЛЬ'
    const mapByName: Map<string, number[]> = new Map()
    parts.forEach((v) => {
      const key = v.name ? String(v.name).split(' ', 1).toString() : DEFAULT_NAME
      let entry: number[] | undefined
      if (mapByName.has(key)) {
        entry = mapByName.get(key)
      }
      if (!entry) {
        entry = []
      }
      entry.push(Number(v.position))

      mapByName.set(key, entry)
    })
    return mapByName
  }

  private isKeyExists = (key: number): boolean => {
    let result = false
    Object.keys(this).forEach((k) => {
      if (this[k] instanceof Map && this[k].has(key)) {
        result = true
      }
    })
    return result
  }
}
