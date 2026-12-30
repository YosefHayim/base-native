// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const peopleShapes = [
  circle(9.5, 8, 3.75),
  line('M3.5 19.5c.4-3.3 2.8-4.75 6-4.75s5.6 1.45 6 4.75'),
  line('M15.25 4.5a3.75 3.75 0 0 1 0 7M17.75 15.25c1.6.7 2.55 2.1 2.75 4.25'),
]

export function PeopleIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={peopleShapes} />
}
