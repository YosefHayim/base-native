// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const warningShapes = [
  line('M9.9 5.2a2.4 2.4 0 0 1 4.2 0l6.1 11.2a2.4 2.4 0 0 1-2.1 3.6H5.9a2.4 2.4 0 0 1-2.1-3.6zM12 9.25v4'),
  dot(12, 16.5),
]

export function WarningIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={warningShapes} />
}
