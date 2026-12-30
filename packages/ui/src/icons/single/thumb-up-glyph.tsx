// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const thumbUpShapes = [
  line('M8 11l3.5-6.6a1 1 0 0 1 .9-.5c1.5 0 2.4 1.2 2.1 2.7L14 9.5h3.6a2.5 2.5 0 0 1 2.4 3L18.8 18a2.5 2.5 0 0 1-2.4 2H8z'),
  line('M8 11H5.5A1.5 1.5 0 0 0 4 12.5v6A1.5 1.5 0 0 0 5.5 20H8'),
]

export function ThumbUpIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={thumbUpShapes} />
}
