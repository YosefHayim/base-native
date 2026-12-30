// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const clockShapes = [
  circle(12, 12, 8.5),
  line('M12 7.25V12l3.25 2'),
]

export function ClockIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={clockShapes} />
}
