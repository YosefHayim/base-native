// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, dot, line } from '../icon-shapes'

export const helpShapes = [
  circle(12, 12, 8.5),
  line('M9.6 9.75a2.4 2.4 0 1 1 3.5 2.2c-.7.35-1.1.8-1.1 1.4'),
  dot(12, 16.25),
]

export function HelpIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={helpShapes} />
}
