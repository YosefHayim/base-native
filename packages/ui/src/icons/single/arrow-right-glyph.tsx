// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const arrowRightShapes = [
  straightLines([[4.5, 12], [19.5, 12]], [[13.5, 6], [19.5, 12], [13.5, 18]]),
]

export function ArrowRightIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={arrowRightShapes} />
}
