// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const unlockShapes = [
  box({ x: 5, y: 10.5, width: 14, height: 10, corner: 3 }),
  line('M8.5 10.5V7a3.5 3.5 0 0 1 6.8-1.2'),
]

export function UnlockIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={unlockShapes} />
}
