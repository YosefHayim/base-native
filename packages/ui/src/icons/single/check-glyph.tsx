// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const checkShapes = [
  line('M4.25 12.5l5 5L19.5 7.25'),
]

export function CheckIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={checkShapes} />
}
