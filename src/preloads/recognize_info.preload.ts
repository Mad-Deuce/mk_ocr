import { contextBridge, ipcRenderer } from 'electron'
import { RecognizeResult } from '../shared/Recognizer.types'

const api = {
  onData: (callback: (data: RecognizeResult) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: RecognizeResult): void => {
      callback(data)
    }

    ipcRenderer.on('data', listener)

    return () => {
      ipcRenderer.removeListener('data', listener)
    }
  },

  onError: (callback: (message: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, message: unknown): void => {
      callback(message)
    }

    ipcRenderer.on('error', listener)

    return () => {
      ipcRenderer.removeListener('error', listener)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
