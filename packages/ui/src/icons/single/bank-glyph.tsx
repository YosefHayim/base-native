// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const bankShapes = [
  line('M4 9.5L12 4l8 5.5zM4 20h16M6.5 9.5V20M12 9.5V20M17.5 9.5V20'),
]

export function BankIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bankShapes} />
}
