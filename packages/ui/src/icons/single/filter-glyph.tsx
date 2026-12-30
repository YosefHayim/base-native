// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const filterShapes = [
  straightLines([[4, 7], [20, 7]], [[7, 12], [17, 12]], [[10, 17], [14, 17]]),
]

export function FilterIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={filterShapes} />
}
