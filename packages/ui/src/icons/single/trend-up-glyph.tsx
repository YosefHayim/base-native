// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const trendUpShapes = [
  straightLines([[3.5, 17], [9, 11.5], [12.5, 15], [20.5, 7]], [[15.5, 7], [20.5, 7], [20.5, 12]]),
]

export function TrendUpIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={trendUpShapes} />
}
