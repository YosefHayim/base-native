// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const deleteShapes = [
  line('M4 7h16M9 7V5.5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2V7'),
  line('M6 7l.7 11.1a2.5 2.5 0 0 0 2.5 2.4h5.6a2.5 2.5 0 0 0 2.5-2.4L18 7'),
]

export function DeleteIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={deleteShapes} />
}
