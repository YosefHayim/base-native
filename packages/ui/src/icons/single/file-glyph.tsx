// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const fileShapes = [
  line('M13.5 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9zM13.5 3.5V9H19'),
]

export function FileIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={fileShapes} />
}
