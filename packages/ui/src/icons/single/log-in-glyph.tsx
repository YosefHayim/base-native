// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const logInShapes = [
  line('M13.5 4h3A3.5 3.5 0 0 1 20 7.5v9a3.5 3.5 0 0 1-3.5 3.5h-3'),
  line('M4 12h11M11 8l4 4-4 4'),
]

export function LogInIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={logInShapes} turnsInRightToLeft={true} />
}
