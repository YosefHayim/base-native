// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const mailShapes = [
  box({ x: 3.5, y: 5.25, width: 17, height: 13.5, corner: 3.5 }),
  line('M4.7 7.25L12 13l7.3-5.75'),
]

export function MailIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={mailShapes} />
}
