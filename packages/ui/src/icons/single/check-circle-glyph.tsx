// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const checkCircleShapes = [
  circle(12, 12, 8.5),
  line('M8.25 12.25L11 15l5-5.25'),
]

export function CheckCircleIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={checkCircleShapes} />
}
