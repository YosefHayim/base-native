// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const toolShapes = [
  line('M19.9 7.4a5 5 0 0 1-6.6 5.9L7 19.6a2.12 2.12 0 0 1-3-3l6.3-6.3a5 5 0 0 1 6.3-6.2L13.7 7l.4 2.9 2.9.4z'),
]

export function ToolIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={toolShapes} />
}
