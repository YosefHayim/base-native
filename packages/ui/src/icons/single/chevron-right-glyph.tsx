// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chevronRightShapes = [
  line('M9.25 6.25L15 12l-5.75 5.75'),
]

export function ChevronRightIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chevronRightShapes} />
}
