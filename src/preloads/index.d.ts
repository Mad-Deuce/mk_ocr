import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI

    api: {
      onData(callback: (payload: unknown) => void): () => void
      onError(callback: (message: unknown) => void): () => void

      addPartHandler: (type: StepPartType) => Promise<string>
      removePartHandler: (rowNumber: number) => Promise<string>
      changeQuantityHandler: (rowNumber: number, quantity: number) => Promise<string>
      copyStepHandler: () => Promise<string>
    }
  }
}

export {}
