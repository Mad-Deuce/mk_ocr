import { FONT } from '../../shared/config'
import { SpecificationRecord } from '../../shared/Excel.types'
import { RecognizeResult } from '../../shared/Recognizer.types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const nameElement: HTMLElement | null = document.getElementById('recognize-value')
  const designationElement: HTMLElement | null = document.getElementById('recognize-designation')
  const metaElement: HTMLElement | null = document.getElementById('recognize-meta')

  window.api.onData((payload) => {
    if (!nameElement || !metaElement || !designationElement) {
      throw new Error('Renderer: value, meta, designationElement render error')
    }

    const p = payload as {
      recognizeResult: RecognizeResult
      specificationRecord: SpecificationRecord
    }

    nameElement.textContent = p.specificationRecord
      ? `${p.recognizeResult.displayText}-${p.specificationRecord.name}`
      : p.recognizeResult.displayText
    designationElement.textContent = p.specificationRecord.designation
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
}

init()
