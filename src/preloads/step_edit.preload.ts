import { contextBridge, ipcRenderer } from 'electron'

const api = {
  onData: (callback: (stepStr: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: string): void => {
      callback(data)
    }

    ipcRenderer.on('data', listener)

    return () => {
      ipcRenderer.removeListener('data', listener)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
