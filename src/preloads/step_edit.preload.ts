import { contextBridge, ipcRenderer } from 'electron'
import { Channel } from '../shared/Events'
import { StepPayload } from '../shared/StepView.types'

const api = {
  onData: (callback: (step: StepPayload) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: StepPayload): void => {
      callback(data)
    }

    ipcRenderer.on('data', listener)

    return () => {
      ipcRenderer.removeListener('data', listener)
    }
  },

  removePartHandler: (rowNumber: number) => ipcRenderer.invoke(Channel.removePart, rowNumber),

  changeQuantityHandler: (rowNumber: number, quantity: number) =>
    ipcRenderer.invoke(Channel.changeQuantity, rowNumber, quantity),

  copyStepHandler: () => ipcRenderer.invoke(Channel.copyStep)
}

contextBridge.exposeInMainWorld('api', api)
