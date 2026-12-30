// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, dot, line } from '../icon-shapes'

export const trainShapes = [
  box({ x: 5.5, y: 3.5, width: 13, height: 14, corner: 3.5 }),
  line('M5.5 10.75h13M8.5 17.5l-2 3M15.5 17.5l2 3'),
  dot(9, 14.25),
  dot(15, 14.25),
]

export function TrainIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={trainShapes} />
}
