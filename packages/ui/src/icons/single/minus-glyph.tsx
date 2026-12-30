// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const minusShapes = [
  line('M4.5 12h15'),
]

export function MinusIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={minusShapes} />
}
