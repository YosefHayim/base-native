// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const microphoneShapes = [
  box({ x: 9, y: 3.5, width: 6, height: 11, corner: 3 }),
  line('M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5'),
]

export function MicrophoneIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={microphoneShapes} />
}
