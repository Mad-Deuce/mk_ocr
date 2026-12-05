import { SCAN_OVERLAY_HEIGHT, SCAN_OVERLAY_WIDTH } from '../../shared/config'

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
}

init()
