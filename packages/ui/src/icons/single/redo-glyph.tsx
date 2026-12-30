// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const redoShapes = [
  line('M15.5 4.5L20 9l-4.5 4.5M20 9H9.5a5.25 5.25 0 0 0 0 10.5H16'),
]

export function RedoIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={redoShapes} turnsInRightToLeft={true} />
}
