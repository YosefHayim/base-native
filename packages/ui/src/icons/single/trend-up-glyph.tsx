// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const trendUpShapes = [
  line('M3.5 17L9 11.5l3.5 3.5 8-8M15.5 7h5v5'),
]

export function TrendUpIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={trendUpShapes} />
}
