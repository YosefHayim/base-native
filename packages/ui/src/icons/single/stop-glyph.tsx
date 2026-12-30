// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const stopShapes = [
  box({ x: 5, y: 5, width: 14, height: 14, corner: 3 }),
]

export function StopIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={stopShapes} />
}
