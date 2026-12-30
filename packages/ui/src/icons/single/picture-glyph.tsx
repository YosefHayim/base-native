// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, circle, line } from '../icon-shapes'

export const pictureShapes = [
  box({ x: 4, y: 4, width: 16, height: 16, corner: 3.5 }),
  circle(9, 9, 1.75),
  line('M4.5 17.75l4.6-4.6a2 2 0 0 1 2.8 0l6.6 6.35'),
]

export function PictureIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={pictureShapes} />
}
