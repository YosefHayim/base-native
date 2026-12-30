// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const briefcaseShapes = [
  box({ x: 3.5, y: 7.5, width: 17, height: 12, corner: 3.5 }),
  line('M8.5 7.5V7A2.5 2.5 0 0 1 11 4.5h2A2.5 2.5 0 0 1 15.5 7v.5M3.5 13h17'),
]

export function BriefcaseIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={briefcaseShapes} />
}
