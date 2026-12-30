// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const timerShapes = [
  circle(12, 13.5, 7),
  line('M12 13.5V10M12 6.5v-3M9.5 3.5h5'),
]

export function TimerIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={timerShapes} />
}
