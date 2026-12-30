// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const placeShapes = [
  line('M12 20.5s-7-5.2-7-10.25a7 6.75 0 0 1 14 0C19 15.3 12 20.5 12 20.5z'),
  circle(12, 10.25, 2.25),
]

export function PlaceIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={placeShapes} />
}
