// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, circle, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const searchShapes = [
  circle(11, 11, 7),
  line('M16 16l4.25 4.25'),
]

export function SearchIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={searchShapes} />
}
