// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const plusShapes = [
  straightLines([[4.5, 12], [19.5, 12]], [[12, 4.5], [12, 19.5]]),
]

export function PlusIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={plusShapes} />
}
