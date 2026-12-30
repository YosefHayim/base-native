// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const arrowDownShapes = [
  straightLines([[12, 4.5], [12, 19.5]], [[6, 13.5], [12, 19.5], [18, 13.5]]),
]

export function ArrowDownIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={arrowDownShapes} />
}
