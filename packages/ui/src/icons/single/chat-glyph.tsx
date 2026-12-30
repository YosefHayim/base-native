// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chatShapes = [
  line('M7.5 4.5h9A3.5 3.5 0 0 1 20 8v5a3.5 3.5 0 0 1-3.5 3.5H12L7.5 20v-3.5A3.5 3.5 0 0 1 4 13V8a3.5 3.5 0 0 1 3.5-3.5z'),
]

export function ChatIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chatShapes} />
}
