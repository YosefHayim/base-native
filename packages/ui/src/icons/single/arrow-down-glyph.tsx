// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const arrowDownShapes = [
  line('M12 4.5v15M6 13.5l6 6 6-6'),
]

export function ArrowDownIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={arrowDownShapes} />
}
