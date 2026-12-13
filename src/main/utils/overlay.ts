import path from 'node:path'
import {
  INFO_OVERLAY_HEIGHT,
  INFO_OVERLAY_WIDTH,
  PART_CONTROL_OVERLAY_HEIGHT,
  PART_CONTROL_OVERLAY_WIDTH,
  SCAN_OVERLAY_HEIGHT,
  SCAN_OVERLAY_WIDTH,
  STEP_EDIT_OVERLAY_HEIGHT,
  STEP_EDIT_OVERLAY_WIDTH
} from '../../shared/config'
import { InfoOverlay } from '../classes/overlay/InfoOverlay'
import { Overlay } from '../classes/overlay/Overlay'
import { PartControlOverlay } from '../classes/overlay/PartControlOverlay'
import { StepEditOverlay } from '../classes/overlay/StepEditOverlay'

export async function initScanOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/scan.preload.js')
  const htmlPath = path.join(__dirname, '../renderer/scan/index.html')
  const overlay = new Overlay(htmlPath, preloadPath, SCAN_OVERLAY_WIDTH, SCAN_OVERLAY_HEIGHT)
  overlay.getInstance().hide()
  overlay.getInstance().webContents.closeDevTools()

  return overlay
}

export async function initRecognizeInfoOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/recognize_info.preload.js')
  const htmlPath = path.join(__dirname, '../renderer/recognize_info/index.html')
  const overlay = new InfoOverlay(htmlPath, preloadPath, INFO_OVERLAY_WIDTH, INFO_OVERLAY_HEIGHT)
  overlay.getInstance().hide()
  overlay.getInstance().webContents.closeDevTools()

  return overlay
}

export async function initPartControlOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/part_control.preload.js')
  const htmlPath = path.join(__dirname, '../renderer/part_control/index.html')
  const overlay = new PartControlOverlay(
    htmlPath,
    preloadPath,
    PART_CONTROL_OVERLAY_WIDTH,
    PART_CONTROL_OVERLAY_HEIGHT
  )
  overlay.getInstance().hide()
  overlay.getInstance().webContents.closeDevTools()

  return overlay
}

export async function initStepEditOverlay(): Promise<Overlay> {
  const preloadPath = path.join(__dirname, '../preload/step_edit.preload.js')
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
