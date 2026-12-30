// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const leafShapes = [
  line('M19.5 4.5c.6 8.5-2.3 14-7.75 14a6 6 0 0 1-6.25-6c0-5.3 5.5-7.7 14-8zM4 20l8.5-8.5'),
]

export function LeafIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={leafShapes} />
}
