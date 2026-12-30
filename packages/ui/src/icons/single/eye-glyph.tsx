// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const eyeShapes = [
  line('M3.25 12C5 8 8.2 5.75 12 5.75S19 8 20.75 12C19 16 15.8 18.25 12 18.25S5 16 3.25 12z'),
  circle(12, 12, 2.75),
]

export function EyeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={eyeShapes} />
}
