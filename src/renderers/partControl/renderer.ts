import { StepPartType } from '../../shared/types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const menu: HTMLElement | null = document.getElementById('menu')

  window.api.onConfirm((isConfirmed) => {
    if (!menu) {
      throw new Error('Renderer: menu render error')
    }

    if (isConfirmed) {
      menu.removeAttribute('hidden')
    } else {
      menu.setAttribute('hidden', '')
    }
  })

  addListeners()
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
