// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const downloadShapes = [
  straightLines([[12, 4], [12, 15.5]], [[7.5, 11], [12, 15.5], [16.5, 11]], [[4.5, 20], [19.5, 20]]),
]

export function DownloadIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={downloadShapes} />
}
