import { screen } from 'electron'
import {
  INFO_OVERLAY_HEIGHT,
  PART_CONTROL_OVERLAY_HEIGHT,
  SCAN_OVERLAY_HEIGHT,
  SCAN_OVERLAY_WIDTH
} from '../../../shared/config'
import { Overlay } from './Overlay'

export class StepEditOverlay extends Overlay {
  public placeOverlay(cursorX: number, cursorY: number): void {
    const display = screen.getDisplayNearestPoint({ x: cursorX, y: cursorY })
    const b = display.bounds

    let x = cursorX - SCAN_OVERLAY_WIDTH / 2
    if (x + this.instance.getBounds().width > b.x + b.width)
      x = b.x + b.width - this.instance.getBounds().width
    if (x < b.x) x = b.x

    let y = cursorY + SCAN_OVERLAY_HEIGHT / 2 + INFO_OVERLAY_HEIGHT + PART_CONTROL_OVERLAY_HEIGHT
    const yDiff = b.y + b.height - (y + this.instance.getBounds().height)
    if (yDiff < 0) {
      if (Math.abs(yDiff) <= this.instance.getBounds().height) {
        y = cursorY - SCAN_OVERLAY_HEIGHT / 2 - this.instance.getBounds().height
        // console.log('yDiff1: ', yDiff, b.height)
      } else if (Math.abs(yDiff) <= this.instance.getBounds().height + INFO_OVERLAY_HEIGHT) {
        y =
          cursorY - SCAN_OVERLAY_HEIGHT / 2 - this.instance.getBounds().height - INFO_OVERLAY_HEIGHT
        // console.log('yDiff2: ', yDiff, b.height)
      } else {
        y =
          cursorY -
          SCAN_OVERLAY_HEIGHT / 2 -
          this.instance.getBounds().height -
          INFO_OVERLAY_HEIGHT -
          PART_CONTROL_OVERLAY_HEIGHT
        // console.log('yDiff3: ', yDiff, b.height)
      }
    }

    if (y < b.y) y = b.y

    this.instance.setPosition(Math.round(x), Math.round(y), false)
  }
}
