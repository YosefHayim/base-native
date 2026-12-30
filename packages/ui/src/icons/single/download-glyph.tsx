// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const downloadShapes = [
  line('M12 4v11.5M7.5 11l4.5 4.5 4.5-4.5M4.5 20h15'),
]

export function DownloadIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={downloadShapes} />
}
