// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const arrowRightShapes = [
  line('M4.5 12h15M13.5 6l6 6-6 6'),
]

export function ArrowRightIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={arrowRightShapes} />
}
