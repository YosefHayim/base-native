// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const dropShapes = [
  line('M12 3.5c4 4 6.25 7.4 6.25 10.75a6.25 6.25 0 0 1-12.5 0C5.75 10.9 8 7.5 12 3.5z'),
]

export function DropIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={dropShapes} />
}
