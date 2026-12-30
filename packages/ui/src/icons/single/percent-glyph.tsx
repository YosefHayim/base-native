// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const percentShapes = [
  circle(7.5, 7.5, 2.75),
  circle(16.5, 16.5, 2.75),
  line('M18.5 5.5l-13 13'),
]

export function PercentIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={percentShapes} />
}
