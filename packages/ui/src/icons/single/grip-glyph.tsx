// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { filledCircle } from '../icon-shapes'

export const gripShapes = [
  filledCircle(9, 6, 0.75),
  filledCircle(9, 12, 0.75),
  filledCircle(9, 18, 0.75),
  filledCircle(15, 6, 0.75),
  filledCircle(15, 12, 0.75),
  filledCircle(15, 18, 0.75),
]

export function GripIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={gripShapes} />
}
