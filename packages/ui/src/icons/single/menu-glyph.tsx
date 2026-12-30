// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const menuShapes = [
  straightLines([[4, 7], [20, 7]], [[4, 12], [20, 12]], [[4, 17], [20, 17]]),
]

export function MenuIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={menuShapes} />
}
