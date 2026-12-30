// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const checkShapes = [
  straightLines([[4.25, 12.5], [9.25, 17.5], [19.5, 7.25]]),
]

export function CheckIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={checkShapes} />
}
