// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const trophyShapes = [
  line('M7.5 4h9v6a4.5 4.5 0 0 1-9 0zM12 14.5V20M8.5 20h7'),
  line('M7.5 6H4v1.5A3.5 3.5 0 0 0 7.5 11M16.5 6H20v1.5a3.5 3.5 0 0 1-3.5 3.5'),
]

export function TrophyIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={trophyShapes} />
}
