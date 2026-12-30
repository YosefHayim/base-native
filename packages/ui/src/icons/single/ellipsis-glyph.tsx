// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, filledCircle } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const ellipsisShapes = [
  filledCircle(5.5, 12, 0.75),
  filledCircle(12, 12, 0.75),
  filledCircle(18.5, 12, 0.75),
]

export function EllipsisIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={ellipsisShapes} />
}
