// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const sunShapes = [
  circle(12, 12, 4),
  line('M12 3.25V5M12 19v1.75M3.25 12H5M19 12h1.75'),
  line('M5.81 5.81l1.24 1.24M16.95 16.95l1.24 1.24M5.81 18.19l1.24-1.24M16.95 7.05l1.24-1.24'),
]

export function SunIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={sunShapes} />
}
