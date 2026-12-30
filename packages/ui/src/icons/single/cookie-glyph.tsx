// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const cookieShapes = [
  line('M14.72 3.95a8.5 8.5 0 1 0 5.33 5.33 4.2 4.2 0 0 1-5.33-5.33z'),
  dot(9.25, 8.5),
  dot(8, 13.75),
  dot(12.75, 12),
  dot(14, 16.5),
  dot(19, 5),
]

export function CookieIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={cookieShapes} />
}
