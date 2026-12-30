// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const moonShapes = [
  line('M20.3 13.8A8.5 8.5 0 1 1 10.2 3.7a6.75 6.75 0 0 0 10.1 10.1z'),
]

export function MoonIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={moonShapes} />
}
