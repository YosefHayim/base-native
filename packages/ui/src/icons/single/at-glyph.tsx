// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const atShapes = [
  circle(12, 12, 3.5),
  line('M15.5 8.5V13a2.5 2.5 0 0 0 5 0v-1a8.5 8.5 0 1 0-3.4 6.8'),
]

export function AtIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={atShapes} />
}
