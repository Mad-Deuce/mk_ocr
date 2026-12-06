function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const stepEditForm: HTMLElement | null = document.getElementById('step-edit-form')

  window.api.onConfirm((isConfirmed) => {
    if (!stepEditForm) {
      throw new Error('Renderer: stepEditForm render error')
    }

    if (isConfirmed) {
      stepEditForm.removeAttribute('hidden')
    } else {
      stepEditForm.setAttribute('hidden', '')
    }
  })
}

init()
