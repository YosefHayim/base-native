// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { filledCircle } from '../icon-shapes'

export const dotShapes = [
  filledCircle(12, 12, 4),
]

export function DotIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={dotShapes} />
}
