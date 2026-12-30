// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, dot, line } from '../icon-shapes'

export const smileShapes = [
  circle(12, 12, 8.5),
  line('M8.25 14a4.35 4.35 0 0 0 7.5 0'),
  dot(9, 9.75),
  dot(15, 9.75),
]

export function SmileIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={smileShapes} />
}
