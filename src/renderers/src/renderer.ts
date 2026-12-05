import { FONT, SCAN_OVERLAY_HEIGHT, SCAN_OVERLAY_WIDTH } from '../../shared/config'
import { StepPartType } from '../../shared/types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const scanRegion: HTMLElement | null = document.getElementById('scan-region')
  if (scanRegion) {
    scanRegion.style.width = SCAN_OVERLAY_WIDTH + 'px'
    scanRegion.style.height = SCAN_OVERLAY_HEIGHT + 'px'
  }

  const value: HTMLElement | null = document.getElementById('recognize-value')
  const meta: HTMLElement | null = document.getElementById('recognize-meta')

  window.api.onRecognizeResult((data) => {
    if (!value || !meta) {
      throw new Error('Renderer: value, meta render error')
    }

    value.textContent = data.text
    meta.textContent = `${FONT} · ${data.confidence}% · ${data.count} digit(s)`
  })

  // renderMenu()
  const menu: HTMLElement | null = document.getElementById('menu')
  const stepEditForm: HTMLElement | null = document.getElementById('step-edit-form')

  window.api.onConfirm((isConfirmed) => {
    if (!menu) {
      throw new Error('Renderer: menu render error')
    }
    if (!stepEditForm) {
      throw new Error('Renderer: stepEditForm render error')
    }

    if (isConfirmed) {
      menu.removeAttribute('hidden')
      stepEditForm.removeAttribute('hidden')
    } else {
      menu.setAttribute('hidden', '')
      stepEditForm.setAttribute('hidden', '')
    }
  })

  addListeners()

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

function addListeners(): void {
  const addDevButton: HTMLElement | null = document.getElementById('btn-add-dev')
  const addPlaceButton: HTMLElement | null = document.getElementById('btn-add-place')
  const addFastenerButton: HTMLElement | null = document.getElementById('btn-add-fastener')
  const addWasherButton: HTMLElement | null = document.getElementById('btn-add-washer')

  addDevButton?.addEventListener('click', async () => {
    const result = await window.api.addPartHandler(StepPartType.Dev)
    console.log('result: ', result)
  })
  addPlaceButton?.addEventListener('click', async () => {
    const result = await window.api.addPartHandler(StepPartType.Place)
    console.log('result: ', result)
  })
  addFastenerButton?.addEventListener('click', async () => {
    const result = await window.api.addPartHandler(StepPartType.Fastener)
    console.log('result: ', result)
  })
  addWasherButton?.addEventListener('click', async () => {
    const result = await window.api.addPartHandler(StepPartType.Washer)
    console.log('result: ', result)
  })
}

init()
