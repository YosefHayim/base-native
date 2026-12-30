// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const soundWaveShapes = [
  straightLines([[4, 10.5], [4, 13.5]], [[8, 7.5], [8, 16.5]], [[12, 4.5], [12, 19.5]], [[16, 7.5], [16, 16.5]], [[20, 10.5], [20, 13.5]]),
]

export function SoundWaveIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={soundWaveShapes} />
}
