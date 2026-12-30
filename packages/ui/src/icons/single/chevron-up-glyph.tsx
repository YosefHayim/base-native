// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const chevronUpShapes = [
  straightLines([[6.25, 14.75], [12, 9], [17.75, 14.75]]),
]

export function ChevronUpIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={chevronUpShapes} />
}
