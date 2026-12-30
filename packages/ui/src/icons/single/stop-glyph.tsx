// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box } from '../icon-shapes'

export const stopShapes = [
  box({ x: 5, y: 5, width: 14, height: 14, corner: 3 }),
]

export function StopIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={stopShapes} />
}
