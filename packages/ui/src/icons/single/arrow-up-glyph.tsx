// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const arrowUpShapes = [
  straightLines([[12, 19.5], [12, 4.5]], [[6, 10.5], [12, 4.5], [18, 10.5]]),
]

export function ArrowUpIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={arrowUpShapes} />
}
