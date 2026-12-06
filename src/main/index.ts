import { app, globalShortcut, ipcMain, screen } from 'electron'
import path from 'node:path'
import {
  FONT,
  INFO_OVERLAY_HEIGHT,
  INFO_OVERLAY_WIDTH,
  INTERVAL_MS,
  PART_CONTROL_OVERLAY_HEIGHT,
  PART_CONTROL_OVERLAY_WIDTH,
  RECOGNIZE_THRESHOLD,
  SCAN_OVERLAY_HEIGHT,
  SCAN_OVERLAY_WIDTH,
  STEP_EDIT_OVERLAY_HEIGHT,
  STEP_EDIT_OVERLAY_WIDTH
} from '../shared/config'
import { StepPartType } from '../shared/types'
import Dictionary from './services/dict/dict.service'
import { ExcelService } from './services/excel/excel.service'
import { Recognizer } from './services/recognize/Recognizer.service'
import { IRecognizer, RecognizeResult } from './services/recognize/Recognizer.types'
import { Scanner } from './services/scan/Scanner.service'
import { IScanner } from './services/scan/Scanner.types'
import { InstallStep } from './services/step/step'
import { InfoOverlay } from './shared/classes/overlay/InfoOverlay'
import { IOverlay, Overlay } from './shared/classes/overlay/Overlay'
import { PartControlOverlay } from './shared/classes/overlay/PartControlOverlay'
import { StepEditOverlay } from './shared/classes/overlay/StepEditOverlay'
import { SpecificationRecord } from './shared/types/excel.types'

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

async function initScanOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/index.js')
  const htmlPath = path.join(__dirname, '../renderer/scan/index.html')
  const overlay = new Overlay(htmlPath, preloadPath, SCAN_OVERLAY_WIDTH, SCAN_OVERLAY_HEIGHT)
  overlay.getInstance().hide()
  return overlay
}

async function initRecognizeInfoOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/index.js')
  const htmlPath = path.join(__dirname, '../renderer/recognize_info/index.html')
  const overlay = new InfoOverlay(htmlPath, preloadPath, INFO_OVERLAY_WIDTH, INFO_OVERLAY_HEIGHT)
  overlay.getInstance().hide()
  return overlay
}

async function initPartControlOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/index.js')
  const htmlPath = path.join(__dirname, '../renderer/part_control/index.html')
  const overlay = new PartControlOverlay(
    htmlPath,
    preloadPath,
    PART_CONTROL_OVERLAY_WIDTH,
    PART_CONTROL_OVERLAY_HEIGHT
  )
  overlay.getInstance().hide()
  return overlay
}

async function initStepEditOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/index.js')
  const htmlPath = path.join(__dirname, '../renderer/step_edit/index.html')
  const overlay = new StepEditOverlay(
    htmlPath,
    preloadPath,
    STEP_EDIT_OVERLAY_WIDTH,
    STEP_EDIT_OVERLAY_HEIGHT
  )
  overlay.getInstance().hide()
  return overlay
}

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

    recognizeInfoOverlay.sendRecognizeResult({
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

    partControlOverlay.sendResultConfirm(isConfirmed)
    stepEditOverlay.sendResultConfirm(isConfirmed)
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

ipcMain.handle('add-part-handler', async (_, type: StepPartType) => {
  if (step && specificationRecord) {
    step.addPart(specificationRecord, type)
  }
  return `Result from main process: ${step.toString()}`
})
