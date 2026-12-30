// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { dot, line } from '../icon-shapes'

export const wifiShapes = [
  line('M3.5 9.75a12 12 0 0 1 17 0M7 13.75a7.07 7.07 0 0 1 10 0'),
  dot(12, 18),
]

export function WifiIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={wifiShapes} />
}
