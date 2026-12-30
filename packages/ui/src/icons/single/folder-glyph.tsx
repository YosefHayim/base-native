// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const folderShapes = [
  line('M3.5 8a3 3 0 0 1 3-3h2.8a2 2 0 0 1 1.5.7l1.7 1.8h5a3 3 0 0 1 3 3V16a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z'),
]

export function FolderIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={folderShapes} />
}
