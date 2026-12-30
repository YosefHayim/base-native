// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const headphonesShapes = [
  line('M4 15v-3a8 8 0 0 1 16 0v3'),
  box({ x: 4, y: 13.5, width: 4, height: 6.5, corner: 1.75 }),
  box({ x: 16, y: 13.5, width: 4, height: 6.5, corner: 1.75 }),
]

export function HeadphonesIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={headphonesShapes} />
}
