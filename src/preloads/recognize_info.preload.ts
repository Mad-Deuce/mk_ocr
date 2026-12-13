import { contextBridge, ipcRenderer } from 'electron'
import { OutputEvent } from '../shared/Events'
import { SpecificationRecord } from '../shared/Excel.types'
import { RecognizeResult } from '../shared/Recognizer.types'

const api = {
  onData: (
    callback: (payload: {
      recognizeResult: RecognizeResult
      specificationRecord: SpecificationRecord
    }) => void
  ) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      payload: {
        recognizeResult: RecognizeResult
        specificationRecord: SpecificationRecord
      }
    ): void => {
      callback(payload)
    }

    ipcRenderer.on(OutputEvent.data, listener)

    return () => {
      ipcRenderer.removeListener(OutputEvent.data, listener)
    }
  },

  onError: (callback: (message: unknown) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, message: unknown): void => {
      callback(message)
    }

    ipcRenderer.on(OutputEvent.error, listener)

    return () => {
      ipcRenderer.removeListener(OutputEvent.error, listener)
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
