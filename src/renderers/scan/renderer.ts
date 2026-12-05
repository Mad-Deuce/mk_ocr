import { SCAN_REGION_HEIGHT, SCAN_REGION_WIDTH } from '../../shared/config'

function init(): void {
  window.addEventListener('DOMContentLoaded', () => {
    doAThing()
  })
}

async function doAThing(): Promise<void> {
  const scanRegion: HTMLElement | null = document.getElementById('scan-region')
  if (scanRegion) {
    scanRegion.style.width = SCAN_REGION_WIDTH + 'px'
    scanRegion.style.height = SCAN_REGION_HEIGHT + 'px'
  }
}

init()
