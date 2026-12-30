// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const chevronRightShapes = [
  straightLines([[9.25, 6.25], [15, 12], [9.25, 17.75]]),
]

export function ChevronRightIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={chevronRightShapes} />
}
