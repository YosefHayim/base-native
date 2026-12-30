// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const sendShapes = [
  line('M20.5 3.5l-17 6.3 7 3.7 3.7 7zM10.5 13.5l3.7-3.7'),
]

export function SendIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={sendShapes} turnsInRightToLeft={true} />
}
