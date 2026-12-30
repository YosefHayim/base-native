// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const eyeOffShapes = [
  line('M3.25 12C5 8 8.2 5.75 12 5.75S19 8 20.75 12C19 16 15.8 18.25 12 18.25S5 16 3.25 12z'),
  line('M4.5 4.5l15 15'),
]

export function EyeOffIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={eyeOffShapes} />
}
