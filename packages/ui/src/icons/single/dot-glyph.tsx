// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, filledCircle } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const dotShapes = [
  filledCircle(12, 12, 4),
]

export function DotIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={dotShapes} />
}
