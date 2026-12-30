// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const refreshShapes = [
  line('M19.5 4v5h-5M19.5 9a8 8 0 1 0 .5 3'),
]

export function RefreshIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={refreshShapes} />
}
