// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const arrowLeftShapes = [
  straightLines([[19.5, 12], [4.5, 12]], [[10.5, 6], [4.5, 12], [10.5, 18]]),
]

export function ArrowLeftIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={arrowLeftShapes} />
}
