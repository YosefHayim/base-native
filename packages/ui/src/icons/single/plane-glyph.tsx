// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const planeShapes = [
  line('M12 3.5a1.75 1.75 0 0 0-1.75 1.75V9.5L3.5 14v2l6.75-2v3.5L8 20.5h8l-2.25-3V14l6.75 2v-2l-6.75-4.5V5.25A1.75 1.75 0 0 0 12 3.5z'),
]

export function PlaneIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={planeShapes} />
}
