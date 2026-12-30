// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { circle, line } from '../icon-shapes'

export const globeShapes = [
  circle(12, 12, 8.5),
  line('M3.5 12h17M12 3.5c2.5 2.4 3.75 5.2 3.75 8.5S14.5 18.1 12 20.5c-2.5-2.4-3.75-5.2-3.75-8.5S9.5 5.9 12 3.5z'),
]

export function GlobeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={globeShapes} />
}
