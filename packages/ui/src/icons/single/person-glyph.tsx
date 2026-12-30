// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const personShapes = [
  circle(12, 8, 4),
  line('M4.5 20c.6-3.6 3.6-5.25 7.5-5.25s6.9 1.65 7.5 5.25'),
]

export function PersonIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={personShapes} />
}
