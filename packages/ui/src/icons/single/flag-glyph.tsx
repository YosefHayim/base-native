// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const flagShapes = [
  line('M5.5 3.5v17M5.5 5H19l-3 4.25 3 4.25H5.5'),
]

export function FlagIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={flagShapes} />
}
