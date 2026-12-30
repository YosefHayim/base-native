// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const homeShapes = [
  line('M4.5 10.8L12 4.5l7.5 6.3v6.7a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5zM12 20v-4.5'),
]

export function HomeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={homeShapes} />
}
