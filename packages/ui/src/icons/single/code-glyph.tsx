// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const codeShapes = [
  straightLines([[8.5, 7], [3.5, 12], [8.5, 17]], [[15.5, 7], [20.5, 12], [15.5, 17]]),
]

export function CodeIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={codeShapes} />
}
