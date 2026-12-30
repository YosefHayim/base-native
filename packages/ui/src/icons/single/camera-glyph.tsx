// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const cameraShapes = [
  line('M4 10a2.5 2.5 0 0 1 2.5-2.5H8L9.5 5h5L16 7.5h1.5A2.5 2.5 0 0 1 20 10v6.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z'),
  circle(12, 13, 3),
]

export function CameraIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={cameraShapes} />
}
