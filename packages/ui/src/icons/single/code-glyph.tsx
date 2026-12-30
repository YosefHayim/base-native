// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const codeShapes = [
  line('M8.5 7l-5 5 5 5M15.5 7l5 5-5 5'),
]

export function CodeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={codeShapes} />
}
