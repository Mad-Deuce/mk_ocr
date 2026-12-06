import { screen } from 'electron'
import {
  INFO_OVERLAY_HEIGHT,
  PART_CONTROL_OVERLAY_HEIGHT,
  SCAN_OVERLAY_HEIGHT,
  SCAN_OVERLAY_WIDTH
} from '../../../../shared/config'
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
    if (y + this.instance.getBounds().height > b.y + b.height)
      y =
        cursorY -
        SCAN_OVERLAY_HEIGHT / 2 -
        this.instance.getBounds().height -
        INFO_OVERLAY_HEIGHT -
        PART_CONTROL_OVERLAY_HEIGHT
    if (y < b.y) y = b.y

    this.instance.setPosition(Math.round(x), Math.round(y), false)
  }
}
