// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const muteShapes = [
  line('M4 9.5h3.5l4.5-4v13l-4.5-4H4z'),
  line('M15.5 9.5l5 5M20.5 9.5l-5 5'),
]

export function MuteIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={muteShapes} />
}
