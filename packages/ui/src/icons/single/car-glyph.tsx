// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const carShapes = [
  box({ x: 3.5, y: 10.5, width: 17, height: 7, corner: 2.5 }),
  line('M5 10.5l1.35-3.75A2.5 2.5 0 0 1 8.7 5h6.6a2.5 2.5 0 0 1 2.35 1.75L19 10.5M6.5 17.5V20M17.5 17.5V20'),
  dot(7.25, 14),
  dot(16.75, 14),
]

export function CarIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={carShapes} />
}
