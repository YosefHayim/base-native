// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const settingsShapes = [
  line('M4 8h4M13 8h7M4 16h7M16 16h4'),
  circle(10.5, 8, 2.5),
  circle(13.5, 16, 2.5),
]

export function SettingsIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={settingsShapes} />
}
