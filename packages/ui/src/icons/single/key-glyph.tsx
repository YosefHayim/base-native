// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const keyShapes = [
  circle(8.25, 15.75, 4.25),
  line('M11.25 12.75l8.25-8.25M15.5 8.5l3 3'),
]

export function KeyIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={keyShapes} />
}
