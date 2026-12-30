// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chevronDownShapes = [
  line('M6.25 9.25L12 15l5.75-5.75'),
]

export function ChevronDownIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chevronDownShapes} />
}
