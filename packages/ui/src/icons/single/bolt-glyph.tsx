// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const boltShapes = [
  line('M13.25 3.5l-8 10h6l-1 7 8.25-10h-6z'),
]

export function BoltIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={boltShapes} />
}
