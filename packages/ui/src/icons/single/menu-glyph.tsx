// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const menuShapes = [
  line('M4 7h16M4 12h16M4 17h16'),
]

export function MenuIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={menuShapes} />
}
