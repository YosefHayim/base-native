// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const uploadShapes = [
  line('M12 15.5V4M7.5 8.5L12 4l4.5 4.5M4.5 20h15'),
]

export function UploadIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={uploadShapes} />
}
