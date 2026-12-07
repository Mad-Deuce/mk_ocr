function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  window.api.onData((data) => {
    const stepTextarea: HTMLTextAreaElement | null = document.getElementById(
      'step-textarea'
    ) as HTMLTextAreaElement

    if (!stepTextarea) {
      throw new Error('Step Edit Renderer: stepTextarea render error')
    }
    stepTextarea.value = data as string
    console.log(data)
  })
}

init()
