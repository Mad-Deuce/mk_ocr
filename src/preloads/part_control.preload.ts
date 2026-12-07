import { contextBridge, ipcRenderer } from 'electron'
import { StepPartType } from '../shared/StepPart.types'

const api = {
  addPartHandler: (type: StepPartType) => ipcRenderer.invoke('add-part-handler', type)
}

contextBridge.exposeInMainWorld('api', api)
