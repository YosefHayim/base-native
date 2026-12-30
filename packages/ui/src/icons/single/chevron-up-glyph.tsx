// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chevronUpShapes = [
  line('M6.25 14.75L12 9l5.75 5.75'),
]

export function ChevronUpIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chevronUpShapes} />
}
