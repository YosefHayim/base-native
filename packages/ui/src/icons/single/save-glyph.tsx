// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const saveShapes = [
  line('M4 7.5A3.5 3.5 0 0 1 7.5 4h7.4a3 3 0 0 1 2.1.9L19.1 7a3 3 0 0 1 .9 2.1v7.4a3.5 3.5 0 0 1-3.5 3.5h-9A3.5 3.5 0 0 1 4 16.5z'),
  line('M8 20v-6h8v6M8.5 4v4.5H14'),
]

export function SaveIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={saveShapes} />
}
