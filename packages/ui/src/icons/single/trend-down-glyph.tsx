// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const trendDownShapes = [
  line('M3.5 7L9 12.5 12.5 9l8 8M15.5 17h5v-5'),
]

export function TrendDownIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={trendDownShapes} />
}
