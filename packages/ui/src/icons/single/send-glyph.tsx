// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const sendShapes = [
  straightLines([[20.5, 3.5], [3.5, 9.8], [10.5, 13.5], [14.2, 20.5], [20.5, 3.5]], [[10.5, 13.5], [14.2, 9.8]]),
]

export function SendIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={sendShapes} turnsInRightToLeft={true} />
}
