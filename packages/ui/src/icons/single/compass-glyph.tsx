// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const compassShapes = [
  circle(12, 12, 8.5),
  line('M15.75 8.25L13.5 13.5l-5.25 2.25L10.5 10.5z'),
]

export function CompassIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={compassShapes} />
}
