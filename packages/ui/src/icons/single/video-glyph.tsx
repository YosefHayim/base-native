// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const videoShapes = [
  box({ x: 3.5, y: 6, width: 11.5, height: 12, corner: 3.5 }),
  line('M15 10.7l5.5-3.2v9L15 13.3'),
]

export function VideoIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={videoShapes} />
}
