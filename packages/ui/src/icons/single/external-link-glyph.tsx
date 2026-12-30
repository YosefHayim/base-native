// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const externalLinkShapes = [
  box({ x: 4, y: 4, width: 16, height: 16, corner: 3.5 }),
  line('M8.75 15.25l6.5-6.5M10 8.75h5.25V14'),
]

export function ExternalLinkIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={externalLinkShapes} turnsInRightToLeft={true} />
}
