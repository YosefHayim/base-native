// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const pieShapes = [
  circle(12, 12, 8.5),
  line('M12 3.5V12h8.5'),
]

export function PieIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={pieShapes} />
}
