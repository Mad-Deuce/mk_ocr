import { contextBridge, ipcRenderer } from 'electron'
import { RecognizeResult } from '../main/classes/recognizer/Recognizer.types'

const api = {
  onRecognizeResult: (callback: (data: RecognizeResult) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: RecognizeResult): void => {
      callback(data)
    }

    ipcRenderer.on('ocr-result', listener)

    return () => {
      ipcRenderer.removeListener('ocr-result', listener)
    }
  },

  onError: (callback: (message: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, message: unknown): void => {
      callback(message)
    }

    ipcRenderer.on('ocr-error', listener)

    return () => {
      ipcRenderer.removeListener('ocr-error', listener)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
