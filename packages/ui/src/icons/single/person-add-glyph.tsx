// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const personAddShapes = [
  circle(9.5, 8, 3.75),
  line('M3.5 19.5c.4-3.3 2.8-4.75 6-4.75s5.6 1.45 6 4.75'),
  line('M18.25 8.5v5M15.75 11h5'),
]

export function PersonAddIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={personAddShapes} />
}
