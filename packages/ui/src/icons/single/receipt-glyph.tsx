// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const receiptShapes = [
  line('M5.5 6.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v14l-3.25-2L12 20.5l-3.25-2-3.25 2zM9 8.5h6M9 12.5h6'),
]

export function ReceiptIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={receiptShapes} />
}
