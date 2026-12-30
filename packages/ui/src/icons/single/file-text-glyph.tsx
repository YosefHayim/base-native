// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const fileTextShapes = [
  line('M13.5 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V9zM13.5 3.5V9H19'),
  line('M8.5 12.5h7M8.5 16H13'),
]

export function FileTextIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={fileTextShapes} />
}
