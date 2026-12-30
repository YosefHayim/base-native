// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const closeShapes = [
  line('M6 6l12 12M18 6L6 18'),
]

export function CloseIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={closeShapes} />
}
