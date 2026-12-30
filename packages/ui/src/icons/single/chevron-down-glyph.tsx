// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const chevronDownShapes = [
  straightLines([[6.25, 9.25], [12, 15], [17.75, 9.25]]),
]

export function ChevronDownIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={chevronDownShapes} />
}
