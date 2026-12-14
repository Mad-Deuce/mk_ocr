import { FONT } from '../../shared/config'
import { SpecificationRecord } from '../../shared/Excel.types'
import { RecognizeResult } from '../../shared/Recognizer.types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const positionElement: HTMLElement | null = document.getElementById('recognize-value')
  const nameElement: HTMLElement | null = document.getElementById('recognize-name')
  const designationElement: HTMLElement | null = document.getElementById('recognize-designation')
  const metaElement: HTMLElement | null = document.getElementById('recognize-meta')
  const copyBtn: HTMLElement | null = document.getElementById('btn-copy')

  if (!positionElement || !nameElement || !metaElement || !designationElement) {
    throw new Error('Renderer: value, meta, designationElement render error')
  }

  window.api.onData((payload) => {
    const p = payload as {
      recognizeResult: RecognizeResult
      specificationRecord: SpecificationRecord
    }

    positionElement.textContent = p.specificationRecord
      ? `${p.recognizeResult.displayText}-`
      : p.recognizeResult.displayText

    nameElement.textContent = p.specificationRecord
      ? `${p.specificationRecord.name}`
      : p.recognizeResult.displayText

    designationElement.textContent = p.specificationRecord?.designation
      ? `${p.specificationRecord.designation}`
      : '-'

    metaElement.textContent = `${FONT} · ${Math.round(p.recognizeResult.confidence * 100)}% · ${p.recognizeResult.count} digit(s)`
  })

  window.api.onError((message) => {
    if (nameElement) {
      nameElement.textContent = '!'
    }

    if (metaElement) {
      metaElement.textContent = String(message).slice(0, 48)
    }
  })

  copyBtn?.addEventListener('click', async () => {
    const type = 'text/plain'
    const content =
      designationElement.textContent != '-'
        ? designationElement.textContent
        : nameElement.textContent
    const clipboardItemData = {
      [type]: content
    }
    const clipboardItem = new ClipboardItem(clipboardItemData)
    await navigator.clipboard.write([clipboardItem])
    console.log('copied to clipboard')
  })
}

init()
