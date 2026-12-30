// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const coinsShapes = [
  circle(9.25, 9.25, 5.5),
  line('M9.25 7.5V11M14.75 9.75a5.5 5.5 0 1 1-5 5'),
]

export function CoinsIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={coinsShapes} />
}
