// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const boltShapes = [
  straightLines([[13.25, 3.5], [5.25, 13.5], [11.25, 13.5], [10.25, 20.5], [18.5, 10.5], [12.5, 10.5], [13.25, 3.5]]),
]

export function BoltIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={boltShapes} />
}
