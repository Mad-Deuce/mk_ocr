import { ElectronAPI } from '@electron-toolkit/preload'
import { RecognizeResult } from '../main/shared/types/types'

declare global {
  interface Window {
    electron: ElectronAPI

    api: {
      onRecognizeResult(callback: (data: RecognizeResult) => void): () => void

      onError(callback: (message: unknown) => void): () => void

      onConfirm(callback: (isConfirmed: boolean) => void): () => void

      addPartHandler: (type: StepPartType) => Promise<string>
    }
  }
}

export {}
