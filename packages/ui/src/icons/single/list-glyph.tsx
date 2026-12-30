// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const listShapes = [
  dot(4.75, 7),
  dot(4.75, 12),
  dot(4.75, 17),
  line('M9 7h11M9 12h11M9 17h11'),
]

export function ListIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={listShapes} turnsInRightToLeft={true} />
}
