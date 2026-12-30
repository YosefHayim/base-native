// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const closeShapes = [
  straightLines([[6, 6], [18, 18]], [[18, 6], [6, 18]]),
]

export function CloseIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={closeShapes} />
}
