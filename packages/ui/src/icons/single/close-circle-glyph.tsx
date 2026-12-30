// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const closeCircleShapes = [
  circle(12, 12, 8.5),
  line('M9.25 9.25l5.5 5.5M14.75 9.25l-5.5 5.5'),
]

export function CloseCircleIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={closeCircleShapes} />
}
