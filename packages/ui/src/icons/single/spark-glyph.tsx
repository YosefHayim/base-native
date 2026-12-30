// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const sparkShapes = [
  line('M12 3.25C13.58 9.48 14.52 10.42 20.75 12 14.52 13.58 13.58 14.52 12 20.75 10.42 14.52 9.48 13.58 3.25 12 9.48 10.42 10.42 9.48 12 3.25z'),
]

export function SparkIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={sparkShapes} />
}
