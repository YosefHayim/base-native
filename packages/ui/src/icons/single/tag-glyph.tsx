// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const tagShapes = [
  line('M12.2 4H6.5A2.5 2.5 0 0 0 4 6.5v5.7a2.5 2.5 0 0 0 .73 1.77l5.55 5.55a2.5 2.5 0 0 0 3.54 0l5.7-5.7a2.5 2.5 0 0 0 0-3.54L13.97 4.73A2.5 2.5 0 0 0 12.2 4z'),
  dot(8.5, 8.5),
]

export function TagIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={tagShapes} />
}
