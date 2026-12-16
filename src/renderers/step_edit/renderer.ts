import { Channel } from '../../shared/Events'
import { StepPayload, StepSegment, StepView } from '../../shared/StepView.types'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  window.api.onData((data) => {
    const step = data as StepPayload

    const stepTextarea: HTMLTextAreaElement | null = document.getElementById(
      'step-textarea'
    ) as HTMLTextAreaElement
    const stepContainer: HTMLElement | null = document.getElementById('step')

    if (!stepTextarea || !stepContainer) {
      throw new Error('Step Edit Renderer: step elements not found')
    }
    stepTextarea.value = step.text
    renderStep(stepContainer, step.view)
  })

  addListeners()
}

// Builds the elements with createElement/textContent rather than innerHTML,
// so part names and positions from Excel are never parsed as HTML.
function renderStep(container: HTMLElement, view: StepView): void {
  const lines = view.map((segments) => {
    const line = document.createElement('span')
    segments.forEach((segment) => line.append(...renderSegment(segment)))
    return line
  })

  const children: Node[] = []
  lines.forEach((line, i) => {
    if (i > 0) children.push(document.createElement('br'))
    children.push(line)
  })
  container.replaceChildren(...children)
}

function renderSegment(segment: StepSegment): (Node | string)[] {
  switch (segment.kind) {
    case 'text':
      return [segment.text]

    case 'part': {
      const { rowNumber, position, usedQuantity } = segment.part

      const button = document.createElement('button')
      button.className = 'btn-remove-part'
      button.dataset.eventType = Channel.removePart
      button.dataset.rowNumber = String(rowNumber)
      button.textContent = position

      if (!segment.withQuantity) {
        return [button]
      }

      const input = document.createElement('input')
      input.className = 'input-change-quantity'
      input.type = 'number'
      input.dataset.eventType = Channel.changeQuantity
      input.dataset.rowNumber = String(rowNumber)
      input.value = usedQuantity === null ? '' : String(usedQuantity)

      return [button, ' (', input, ' шт.)']
    }

    case 'fixationRef': {
      const input = document.createElement('input')
      input.className = 'input-ref-num'
      input.type = 'number'
      input.dataset.eventType = Channel.changeFixation
      input.value = String(segment.value)
      return [input]
    }
  }
}

function addListeners(): void {
  const stepEditForm: HTMLElement | null = document.getElementById('step-edit-form')
  type DataSet = { eventType: string; rowNumber: number }

  stepEditForm?.addEventListener('click', async (event: PointerEvent) => {
    const target = event.target as HTMLElement
    const dataSet = target.dataset as unknown as DataSet
    if (dataSet.eventType == Channel.removePart) {
      // dataset values are strings; the step's maps are keyed by number
      const result = await window.api.removePartHandler(Number(dataSet.rowNumber))
      console.log('result: ', result)
    }
  })

  stepEditForm?.addEventListener('change', async (event: Event) => {
    // const result = await window.api.addPartHandler(StepPartType.Dev)
    const target = event.target as HTMLElement
    const dataSet = target.dataset as unknown as DataSet
    if (dataSet.eventType == Channel.changeQuantity) {
      const input = target as HTMLInputElement
      const quantity = input.valueAsNumber
      // Empty or non-numeric input gives NaN; leave the stored quantity unchanged.
      if (Number.isNaN(quantity) || quantity < 0) {
        return
      }
      const result = await window.api.changeQuantityHandler(Number(dataSet.rowNumber), quantity)
      console.log('result: ', result)
    }
  })

  const stepSaveBtn: HTMLElement | null = document.getElementById('btn-save-step')
  const stepCopyBtn: HTMLElement | null = document.getElementById('btn-copy-step')
  const stepNewBtn: HTMLElement | null = document.getElementById('btn-new-step')

  stepSaveBtn?.addEventListener('click', () => {
    console.log('renderer: stepSaveBtn click', Channel.saveStep)
  })
  stepCopyBtn?.addEventListener('click', async () => {
    console.log('renderer: stepCopyBtn click', Channel.copyStep)
    const result = await window.api.copyStepHandler()
    console.log('result: ', result)
  })
  stepNewBtn?.addEventListener('click', () => {
    console.log('renderer: stepNewBtn click', Channel.newStep)
  })
}

init()
