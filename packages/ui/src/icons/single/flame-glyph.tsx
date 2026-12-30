// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const flameShapes = [
  line('M12.25 3.5c.5 3.75 6 5.75 6 11a6.25 6.25 0 0 1-12.5 0c0-2.3 1-4 2.5-5.25.2 1.5.9 2.3 1.75 2.75-.2-3.5.25-6.5 2.25-8.5z'),
]

export function FlameIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={flameShapes} />
}
