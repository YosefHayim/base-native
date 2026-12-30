// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const editShapes = [
  line('M4.5 19.5l1-4.2L16 4.8a2.26 2.26 0 0 1 3.2 3.2L8.7 18.5zM13.4 7.4l3.2 3.2'),
]

export function EditIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={editShapes} />
}
