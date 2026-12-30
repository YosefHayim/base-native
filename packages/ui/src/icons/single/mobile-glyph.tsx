// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const mobileShapes = [
  box({ x: 6.5, y: 3.5, width: 11, height: 17, corner: 3 }),
  line('M11 17.25h2'),
]

export function MobileIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={mobileShapes} />
}
