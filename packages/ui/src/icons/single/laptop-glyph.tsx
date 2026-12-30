// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const laptopShapes = [
  box({ x: 5, y: 5, width: 14, height: 10.5, corner: 2.5 }),
  line('M3.5 19h17'),
]

export function LaptopIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={laptopShapes} />
}
