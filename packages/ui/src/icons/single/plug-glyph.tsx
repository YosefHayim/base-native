// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const plugShapes = [
  line('M8.5 3.5V8M15.5 3.5V8M5.5 8h13v2.5a6.5 6.5 0 0 1-13 0zM12 17v3.5'),
]

export function PlugIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={plugShapes} />
}
