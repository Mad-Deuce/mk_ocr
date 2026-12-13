import { BrowserWindow, screen } from 'electron'
import { OutputEvent } from '../../../shared/Events'

export interface IOverlay {
  getInstance(): BrowserWindow
  sendData(payload: unknown): void
  sendError(error: unknown): void
  placeOverlay(cursorX: number, cursorY: number): void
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

  public sendData(data: unknown): void {
    this.instance.webContents.send(OutputEvent.data, data)
  }

  public sendError(error: unknown): void {
    if (this.instance && !this.instance.isDestroyed())
      this.instance.webContents.send(
        OutputEvent.error,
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
}
