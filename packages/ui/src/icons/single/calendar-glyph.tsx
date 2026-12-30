// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, box, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const calendarShapes = [
  box({ x: 4, y: 5.5, width: 16, height: 14.5, corner: 3.5 }),
  line('M4 10.5h16M8.5 3.5v4M15.5 3.5v4'),
]

export function CalendarIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={calendarShapes} />
}
