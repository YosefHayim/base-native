// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const cardShapes = [
  box({ x: 3.5, y: 5.25, width: 17, height: 13.5, corner: 3.5 }),
  line('M3.5 10h17M7.5 14.75H11'),
]

export function CardIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={cardShapes} />
}
