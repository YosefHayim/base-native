// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const shareShapes = [
  circle(6.5, 12, 2.5),
  circle(17, 6, 2.5),
  circle(17, 18, 2.5),
  line('M8.67 10.76l6.16-3.52M8.67 13.24l6.16 3.52'),
]

export function ShareIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={shareShapes} />
}
