// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const linkShapes = [
  line('M10 7.5H8a4.5 4.5 0 0 0 0 9h2M14 7.5h2a4.5 4.5 0 0 1 0 9h-2M8.5 12h7'),
]

export function LinkIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={linkShapes} />
}
