// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const minusShapes = [
  straightLines([[4.5, 12], [19.5, 12]]),
]

export function MinusIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={minusShapes} />
}
