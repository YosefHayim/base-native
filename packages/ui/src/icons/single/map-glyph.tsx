// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const mapShapes = [
  straightLines([[4, 6.5], [9.3, 4.5], [14.7, 6.5], [20, 4.5], [20, 17.5], [14.7, 19.5], [9.3, 17.5], [4, 19.5], [4, 6.5]], [[9.3, 4.5], [9.3, 17.5]], [[14.7, 6.5], [14.7, 19.5]]),
]

export function MapIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={mapShapes} />
}
