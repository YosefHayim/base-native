// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const flagShapes = [
  straightLines([[5.5, 3.5], [5.5, 20.5]], [[5.5, 5], [19, 5], [16, 9.25], [19, 13.5], [5.5, 13.5]]),
]

export function FlagIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={flagShapes} />
}
