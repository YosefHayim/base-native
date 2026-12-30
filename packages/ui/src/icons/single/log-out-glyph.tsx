// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const logOutShapes = [
  line('M10.5 4h-3A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h3'),
  line('M9 12h11M16 8l4 4-4 4'),
]

export function LogOutIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={logOutShapes} turnsInRightToLeft={true} />
}
