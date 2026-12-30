// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const bellOffShapes = [
  line('M6 16v-5.5a6 6 0 0 1 12 0V16M4 16h16M10.3 20h3.4'),
  line('M4.5 4.5l15 15'),
]

export function BellOffIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bellOffShapes} />
}
