// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const bagShapes = [
  line('M5.5 8h13l.8 9.7a2.1 2.1 0 0 1-2.1 2.3H6.8a2.1 2.1 0 0 1-2.1-2.3zM9 11V7a3 3 0 0 1 6 0v4'),
]

export function BagIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bagShapes} />
}
