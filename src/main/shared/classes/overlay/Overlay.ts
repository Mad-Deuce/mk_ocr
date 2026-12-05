import { BrowserWindow, screen } from 'electron'

const Event = {
  ocrResult: 'ocr-result',
  ocrResultConfirm: 'ocr-result-confirm',
  ocrError: 'ocr-error'
}

export interface IOverlay {
  getInstance(): BrowserWindow
  sendRecognizeResult(result: unknown): void
  sendResultConfirm(isConfirmed: boolean): void
  sendError(error: unknown): void
  placeOverlay(cursorX: number, cursorY: number): void
  extendOverlay(): void
}

export class Overlay implements IOverlay {
  protected instance: BrowserWindow

  constructor(htmlPath: string, preloadPath: string, width?: number, height?: number) {
    this.instance = new BrowserWindow({
      width: width,
      height: height,
      show: true,
      frame: false,
      transparent: true,
      resizable: true,
      movable: false,
      minimizable: false,
      maximizable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      hasShadow: false,
      focusable: true,
      webPreferences: {
        preload: preloadPath,
        contextIsolation: true,
        nodeIntegration: false
      }
    })

    this.instance.webContents.on('preload-error', (_event, preloadPath, error) => {
      console.error('[PRELOAD ERROR]', preloadPath, error)
    })

    this.instance.webContents.on('did-finish-load', () => {
      console.log('[OVERLAY] Renderer loaded')
    })

    this.instance.webContents.openDevTools({ mode: 'detach' })
    this.instance.setAlwaysOnTop(true, 'screen-saver')
    this.instance.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    this.instance.setIgnoreMouseEvents(true, { forward: true })
    this.instance.loadFile(htmlPath)
  }

  public getInstance(): BrowserWindow {
    return this.instance
  }

  public sendRecognizeResult(result: unknown): void {
    this.instance.webContents.send(Event.ocrResult, result)
  }

  public sendResultConfirm(isConfirmed: boolean): void {
    this.instance.webContents.send(Event.ocrResultConfirm, isConfirmed)
  }

  public sendError(error: unknown): void {
    if (this.instance && !this.instance.isDestroyed())
      this.instance.webContents.send(
        Event.ocrError,
        error instanceof Error ? error.message : String(error)
      )
  }

  public placeOverlay(cursorX: number, cursorY: number): void {
    const display = screen.getDisplayNearestPoint({ x: cursorX, y: cursorY })
    const b = display.bounds

    let x = cursorX - this.instance.getBounds().width / 2
    if (x + this.instance.getBounds().width > b.x + b.width)
      x = b.x + b.width - this.instance.getBounds().width
    if (x < b.x) x = b.x

    let y = cursorY - this.instance.getBounds().height / 2
    if (y + this.instance.getBounds().height > b.y + b.height)
      y = b.y + b.height - this.instance.getBounds().height
    if (y < b.y) y = b.y

    this.instance.setPosition(Math.round(x), Math.round(y), false)
  }

  public extendOverlay(): void {
    const cursor = screen.getCursorScreenPoint()
    const display = screen.getDisplayNearestPoint({ x: cursor.x, y: cursor.y })
    const b = display.bounds

    // let x = b.x
    // if (x + SCAN_REGION_WIDTH > b.x + b.width) x = b.x + b.width - SCAN_REGION_WIDTH
    // if (x < b.x) x = b.x

    // let y = b.y
    // if (y + SCAN_REGION_HEIGHT > b.y + b.height) y = b.y + b.height - SCAN_REGION_HEIGHT
    // if (y < b.y) y = b.y

    this.instance.setPosition(Math.round(b.x), Math.round(b.y), false)
    // console.log(this.instance.getBounds())
    // console.log(this.instance.getPosition())
  }
}
