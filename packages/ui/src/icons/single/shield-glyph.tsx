// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const shieldShapes = [
  line('M12 3.5l7 2.5v5.5c0 4.3-2.8 7.3-7 9-4.2-1.7-7-4.7-7-9V6z'),
]

export function ShieldIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={shieldShapes} />
}
