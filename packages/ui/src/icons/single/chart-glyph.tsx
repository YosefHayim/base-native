// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chartShapes = [
  line('M5.5 20v-7M12 20V4.5M18.5 20V10'),
]

export function ChartIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chartShapes} />
}
