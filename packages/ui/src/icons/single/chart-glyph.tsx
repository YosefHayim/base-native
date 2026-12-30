// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const chartShapes = [
  straightLines([[5.5, 20], [5.5, 13]], [[12, 20], [12, 4.5]], [[18.5, 20], [18.5, 10]]),
]

export function ChartIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={chartShapes} />
}
