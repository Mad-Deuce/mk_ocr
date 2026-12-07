import { contextBridge, ipcRenderer } from 'electron'
import { StepPartType } from '../shared/types'

const api = {
  onConfirm: (callback: (isConfirmed: boolean) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: boolean): void => {
      callback(data)
    }

    ipcRenderer.on('ocr-result-confirm', listener)

    return () => {
      ipcRenderer.removeListener('ocr-result-confirm', listener)
    }
  },

  addPartHandler: (type: StepPartType) => ipcRenderer.invoke('add-part-handler', type)
}

contextBridge.exposeInMainWorld('api', api)
