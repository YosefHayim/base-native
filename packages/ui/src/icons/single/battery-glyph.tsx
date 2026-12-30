// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const batteryShapes = [
  box({ x: 3.5, y: 7, width: 14, height: 10, corner: 3 }),
  line('M20.5 10.5v3M7.25 10.75v2.5M10.5 10.75v2.5'),
]

export function BatteryIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={batteryShapes} />
}
