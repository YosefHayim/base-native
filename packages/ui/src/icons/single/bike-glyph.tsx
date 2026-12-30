// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const bikeShapes = [
  circle(7, 15.5, 3.5),
  circle(17, 15.5, 3.5),
  line('M7 15.5l2.75-6h5.5M17 15.5L14.25 6H17M9.75 9.5l-1-3M7 6.5h3.5'),
]

export function BikeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bikeShapes} />
}
