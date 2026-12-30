// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const musicShapes = [
  circle(6.75, 17.25, 2.75),
  circle(16.75, 15.25, 2.75),
  line('M9.5 17.25V6l10-2v11.25'),
]

export function MusicIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={musicShapes} />
}
