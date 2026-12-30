// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const cloudShapes = [
  line('M7.5 18.5a3.95 3.95 0 0 1-.4-7.85 4.8 4.8 0 0 1 9.5-.35 4.12 4.12 0 0 1-.2 8.2z'),
]

export function CloudIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={cloudShapes} />
}
