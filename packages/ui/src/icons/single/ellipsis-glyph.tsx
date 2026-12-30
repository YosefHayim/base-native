// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { filledCircle } from '../icon-shapes'

export const ellipsisShapes = [
  filledCircle(5.5, 12, 0.75),
  filledCircle(12, 12, 0.75),
  filledCircle(18.5, 12, 0.75),
]

export function EllipsisIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={ellipsisShapes} />
}
