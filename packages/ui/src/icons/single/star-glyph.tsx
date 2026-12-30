// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const starShapes = [
  straightLines([[12, 3.75], [14.53, 9.27], [20.56, 9.97], [16.09, 14.08], [17.29, 20.03], [12, 17.05], [6.71, 20.03], [7.91, 14.08], [3.44, 9.97], [9.47, 9.27], [12, 3.75]]),
]

export function StarIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={starShapes} />
}
