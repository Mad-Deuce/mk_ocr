import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI

    api: {
      onData(callback: (data: unknown) => void): () => void
      onError(callback: (message: unknown) => void): () => void

      addPartHandler: (type: StepPartType) => Promise<string>
      onStepUpdate(callback: (data: string) => void): () => void
    }
  }
}

export {}
