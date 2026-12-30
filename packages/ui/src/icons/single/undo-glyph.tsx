// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const undoShapes = [
  line('M8.5 4.5L4 9l4.5 4.5M4 9h10.5a5.25 5.25 0 0 1 0 10.5H8'),
]

export function UndoIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={undoShapes} turnsInRightToLeft={true} />
}
