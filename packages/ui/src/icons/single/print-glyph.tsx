// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const printShapes = [
  line('M7.5 16.5h-1a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v2.5a3 3 0 0 1-3 3h-1M7.5 8V4h9v4'),
  box({ x: 7.5, y: 13, width: 9, height: 7, corner: 1 }),
]

export function PrintIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={printShapes} />
}
