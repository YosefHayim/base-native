// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const chevronLeftShapes = [
  straightLines([[14.75, 6.25], [9, 12], [14.75, 17.75]]),
]

export function ChevronLeftIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={chevronLeftShapes} />
}
