// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const filterShapes = [
  line('M4 7h16M7 12h10M10 17h4'),
]

export function FilterIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={filterShapes} />
}
