// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const trendDownShapes = [
  straightLines([[3.5, 7], [9, 12.5], [12.5, 9], [20.5, 17]], [[15.5, 17], [20.5, 17], [20.5, 12]]),
]

export function TrendDownIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={trendDownShapes} />
}
