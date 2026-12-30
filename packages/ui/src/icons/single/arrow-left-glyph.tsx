// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const arrowLeftShapes = [
  line('M19.5 12h-15M10.5 6l-6 6 6 6'),
]

export function ArrowLeftIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={arrowLeftShapes} />
}
