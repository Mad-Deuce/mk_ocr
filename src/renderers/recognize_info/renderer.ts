import { FONT } from '../../shared/config'
import { RecognizeResult } from '../../shared/Recognizer.types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const value: HTMLElement | null = document.getElementById('recognize-value')
  const meta: HTMLElement | null = document.getElementById('recognize-meta')

  window.api.onData((data) => {
    if (!value || !meta) {
      throw new Error('Renderer: value, meta render error')
    }

    value.textContent = (data as RecognizeResult).text
    meta.textContent = `${FONT} · ${(data as RecognizeResult).confidence}% · ${(data as RecognizeResult).count} digit(s)`
  })

  window.api.onError((message) => {
    console.error('[RENDERER] OCR error:', message)

    if (value) {
      value.textContent = '!'
    }

    if (meta) {
      meta.textContent = String(message).slice(0, 48)
    }
  })
}

init()
