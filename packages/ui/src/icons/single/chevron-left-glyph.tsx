// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const chevronLeftShapes = [
  line('M14.75 6.25L9 12l5.75 5.75'),
]

export function ChevronLeftIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={chevronLeftShapes} />
}
