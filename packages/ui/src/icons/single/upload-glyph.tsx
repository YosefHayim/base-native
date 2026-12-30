// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const uploadShapes = [
  straightLines([[12, 15.5], [12, 4]], [[7.5, 8.5], [12, 4], [16.5, 8.5]], [[4.5, 20], [19.5, 20]]),
]

export function UploadIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={uploadShapes} />
}
