// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const bedShapes = [
  line('M3.5 6v13M3.5 15.75h17M20.5 19v-5a3 3 0 0 0-3-3H11v4.75'),
  circle(7.25, 11.25, 1.75),
]

export function BedIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bedShapes} />
}
