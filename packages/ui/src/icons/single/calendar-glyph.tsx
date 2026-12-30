// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const calendarShapes = [
  box({ x: 4, y: 5.5, width: 16, height: 14.5, corner: 3.5 }),
  line('M4 10.5h16M8.5 3.5v4M15.5 3.5v4'),
]

export function CalendarIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={calendarShapes} />
}
