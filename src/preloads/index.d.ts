import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI

    api: {
      onData(callback: (data: unknown) => void): () => void
      onError(callback: (message: unknown) => void): () => void

      addPartHandler: (type: StepPartType) => Promise<string>
      removePartHandler: (rowNumber: number) => Promise<string>
      changeQuantityHandler: (rowNumber: number, quantity: number) => Promise<string>
      onStepUpdate(callback: (data: string) => void): () => void
    }
  }
}

export {}
