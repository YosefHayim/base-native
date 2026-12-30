// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const phoneShapes = [
  line('M8.2 4H6a2 2 0 0 0-2 2.2C4.6 13.6 10.4 19.4 17.8 20a2 2 0 0 0 2.2-2v-2.2a2 2 0 0 0-1.5-1.9l-2.6-.7a2 2 0 0 0-2 .6l-.7.9a13 13 0 0 1-4-4l.9-.7a2 2 0 0 0 .6-2l-.7-2.5A2 2 0 0 0 8.2 4z'),
]

export function PhoneIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={phoneShapes} />
}
