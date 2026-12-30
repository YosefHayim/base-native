// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const searchShapes = [
  circle(11, 11, 7),
  line('M16 16l4.25 4.25'),
]

export function SearchIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={searchShapes} />
}
