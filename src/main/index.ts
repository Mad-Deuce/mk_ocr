import { app, globalShortcut, ipcMain, screen } from 'electron'
import {
  FONT,
  INTERVAL_MS,
  RECOGNIZE_THRESHOLD,
  SCAN_OVERLAY_HEIGHT,
  SCAN_OVERLAY_WIDTH
} from '../shared/config'
import { Channel } from '../shared/Events'
import { IRecognizer, RecognizeResult } from '../shared/Recognizer.types'
import { StepPartType } from '../shared/StepPart.types'
import Dictionary from './classes/dictionary/Dictionary'
import { ExcelService } from './classes/excel/excel.service'
import { SpecificationRecord } from './classes/excel/excel.types'
import { IOverlay } from './classes/overlay/Overlay'
import { Recognizer } from './classes/recognizer/Recognizer'
import { Scanner } from './classes/scanner/Scanner'
import { IScanner } from './classes/scanner/Scanner.types'
import { InstallStep } from './classes/step/InstallStep'
import {
  initPartControlOverlay,
  initRecognizeInfoOverlay,
  initScanOverlay,
  initStepEditOverlay
} from './utils/overlay'

const properties = {
  SCAN_REGION_HEIGHT: SCAN_OVERLAY_HEIGHT,
  SCAN_REGION_WIDTH: SCAN_OVERLAY_WIDTH,
  FONT,
  RECOGNIZE_THRESHOLD
}
const recognizer: IRecognizer = new Recognizer()
const scanner: IScanner = new Scanner()

let scanOverlay: IOverlay
let recognizeInfoOverlay: IOverlay
let partControlOverlay: IOverlay
let stepEditOverlay: IOverlay

let isActivated = false
let isConfirmed = false
let recognizeResult: RecognizeResult
const step: InstallStep = new InstallStep()
let specificationRecord: SpecificationRecord | undefined

let busy = false

let intervalID: ReturnType<typeof setInterval>

app.whenReady().then(async () => {
  await Dictionary.init()

  scanOverlay = await initScanOverlay()
  recognizeInfoOverlay = await initRecognizeInfoOverlay()
  partControlOverlay = await initPartControlOverlay()
  stepEditOverlay = await initStepEditOverlay()

  registerGlobalShortcut()
})

async function main(): Promise<void> {
  if (busy || !isActivated || !scanOverlay || scanOverlay.getInstance().isDestroyed()) return
  busy = true
  try {
    const cursor = screen.getCursorScreenPoint()
    const scanResult = await scanner.scan(cursor)

    recognizeResult = recognizer.recognize(scanResult)

    scanOverlay.placeOverlay(cursor.x, cursor.y)
    recognizeInfoOverlay.placeOverlay(cursor.x, cursor.y)
    partControlOverlay.placeOverlay(cursor.x, cursor.y)
    stepEditOverlay.placeOverlay(cursor.x, cursor.y)

    // Lazy: connects on first use, retries with cooldown if Excel/workbook wasn't ready
    ExcelService.ensureInitialized()
    specificationRecord = ExcelService.findRecordByPosition(recognizeResult.text)

    recognizeInfoOverlay.sendData({
      text: specificationRecord
        ? `${recognizeResult.displayText}-${specificationRecord.name}`
        : recognizeResult.displayText,
      confidence: Math.round(recognizeResult.confidence * 100),
      count: recognizeResult.count,
      threshold: recognizeResult.threshold
    })
  } catch (error) {
    recognizeInfoOverlay.sendError(error)
  } finally {
    busy = false
  }
}

function startLoop(): void {
  main()
  intervalID = setInterval(main, INTERVAL_MS)
}

function stopLoop(): void {
  intervalID.close()
}

function registerGlobalShortcut(): void {
  globalShortcut.register('Shift+Space', () => {
    isActivated = !isActivated
    if (isActivated) {
      scanOverlay.getInstance().show()
      recognizeInfoOverlay.getInstance().show()
      startLoop()
    } else {
      stopLoop()
      scanOverlay.getInstance().hide()
      recognizeInfoOverlay.getInstance().hide()
      partControlOverlay.getInstance().hide()
      stepEditOverlay.getInstance().hide()
    }
  })

  globalShortcut.register('Control+Space', () => {
    if (!isActivated) {
      return
    }

    isConfirmed = !isConfirmed
    if (isConfirmed) {
      scanOverlay.getInstance().setIgnoreMouseEvents(false)
      recognizeInfoOverlay.getInstance().setIgnoreMouseEvents(false)
      partControlOverlay.getInstance().setIgnoreMouseEvents(false)
      partControlOverlay.getInstance().show()
      stepEditOverlay.getInstance().setIgnoreMouseEvents(false)
      stepEditOverlay.getInstance().show()

      stopLoop()
    } else {
      scanOverlay.getInstance().setIgnoreMouseEvents(true, { forward: true })
      recognizeInfoOverlay.getInstance().setIgnoreMouseEvents(true, { forward: true })
      partControlOverlay.getInstance().setIgnoreMouseEvents(true, { forward: true })
      partControlOverlay.getInstance().hide()
      stepEditOverlay.getInstance().setIgnoreMouseEvents(true, { forward: true })
      stepEditOverlay.getInstance().hide()

      startLoop()
    }
  })

  globalShortcut.register('Escape', () => app.quit())
}

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  ExcelService.dispose()
})

app.on('window-all-closed', () => app.quit())

ipcMain.handle('get-properties', () => {
  return properties
})

ipcMain.handle(Channel.addPart, async (_, type: StepPartType) => {
  if (!step || !specificationRecord) {
    return 'Step or Specification Record are undefined'
  }
  step.addPart(specificationRecord, type)
  stepEditOverlay.sendData(step.toPayload())
  return `Result from main process: Channel=${Channel.addPart} - ${step.toString()}`
})

ipcMain.handle(Channel.removePart, async (_, rowNumber: number) => {
  // Removing works on the current step only; it doesn't need a scanned record.
  step.removePartByRowNumber(Number(rowNumber))
  stepEditOverlay.sendData(step.toPayload())
  return `Result from main process: Channel=${Channel.removePart}- rowNumber:${rowNumber} - ${step.toString()}`
})

ipcMain.handle(Channel.changeQuantity, async (_, rowNumber: number, quantity: number) => {
  const value = Number(quantity)
  if (!Number.isFinite(value) || value < 0) {
    return `Invalid quantity: ${quantity}`
  }
  step.setUsedQuantityByRowNumber(value, Number(rowNumber))
  // No sendData here: the step text has no quantities, and redrawing would
  // drop focus from the next input the user tabbed into.
  return `Result from main process: Channel=${Channel.changeQuantity} - rowNumber:${rowNumber} quantity:${value}`
})
