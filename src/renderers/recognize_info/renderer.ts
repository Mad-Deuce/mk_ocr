import { FONT } from '../../shared/config'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const value: HTMLElement | null = document.getElementById('recognize-value')
  const meta: HTMLElement | null = document.getElementById('recognize-meta')

  window.api.onRecognizeResult((data) => {
    if (!value || !meta) {
      throw new Error('Renderer: value, meta render error')
    }

    value.textContent = data.text
    meta.textContent = `${FONT} · ${data.confidence}% · ${data.count} digit(s)`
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
