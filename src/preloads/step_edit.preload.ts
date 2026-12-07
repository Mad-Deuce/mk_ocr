import { contextBridge, ipcRenderer } from 'electron'

const api = {
  onConfirm: (callback: (isConfirmed: boolean) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: boolean): void => {
      callback(data)
    }

    ipcRenderer.on('ocr-result-confirm', listener)

    return () => {
      ipcRenderer.removeListener('ocr-result-confirm', listener)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
