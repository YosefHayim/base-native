// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const refreshShapes = [
  line('M19.5 4v5h-5M19.5 9a8 8 0 1 0 .5 3'),
]

export function RefreshIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={refreshShapes} />
}
