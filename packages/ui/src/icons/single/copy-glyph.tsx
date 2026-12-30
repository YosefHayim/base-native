// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const copyShapes = [
  box({ x: 8.5, y: 8.5, width: 11.5, height: 11.5, corner: 3 }),
  line('M15.5 8.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5.5a3 3 0 0 0 3 3h1.5'),
]

export function CopyIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={copyShapes} />
}
