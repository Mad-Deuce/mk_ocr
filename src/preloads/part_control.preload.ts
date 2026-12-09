import { contextBridge, ipcRenderer } from 'electron'
import { Channel } from '../shared/Events'
import { StepPartType } from '../shared/StepPart.types'

const api = {
  addPartHandler: (type: StepPartType) => ipcRenderer.invoke(Channel.addPart, type)
}

contextBridge.exposeInMainWorld('api', api)
