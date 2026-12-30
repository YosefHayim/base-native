// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const terminalShapes = [
  box({ x: 3.5, y: 4.75, width: 17, height: 14.5, corner: 3.5 }),
  line('M7.5 9.5L10 12l-2.5 2.5M13 14.5h3.5'),
]

export function TerminalIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={terminalShapes} />
}
