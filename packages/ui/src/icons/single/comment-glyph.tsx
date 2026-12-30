// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const commentShapes = [
  line('M7.5 4.5h9A3.5 3.5 0 0 1 20 8v5a3.5 3.5 0 0 1-3.5 3.5H12L7.5 20v-3.5A3.5 3.5 0 0 1 4 13V8a3.5 3.5 0 0 1 3.5-3.5z'),
  line('M8 8.75h8M8 12.25h5'),
]

export function CommentIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={commentShapes} />
}
