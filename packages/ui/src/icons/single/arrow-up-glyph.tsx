// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const arrowUpShapes = [
  line('M12 19.5v-15M6 10.5l6-6 6 6'),
]

export function ArrowUpIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={arrowUpShapes} />
}
