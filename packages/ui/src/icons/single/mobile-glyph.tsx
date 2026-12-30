// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const mobileShapes = [
  box({ x: 6.5, y: 3.5, width: 11, height: 17, corner: 3 }),
  line('M11 17.25h2'),
]

export function MobileIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={mobileShapes} />
}
