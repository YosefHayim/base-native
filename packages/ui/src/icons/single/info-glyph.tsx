// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, dot, line } from '../icon-shapes'

export const infoShapes = [
  circle(12, 12, 8.5),
  line('M12 11.5V16'),
  dot(12, 8.25),
]

export function InfoIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={infoShapes} />
}
