// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, straightLines } from '../icon-shapes'
import { LineIcon } from '../line-icon'

export const bankShapes = [
  straightLines([[4, 9.5], [12, 4], [20, 9.5], [4, 9.5]], [[4, 20], [20, 20]], [[6.5, 9.5], [6.5, 20]], [[12, 9.5], [12, 20]], [[17.5, 9.5], [17.5, 20]]),
]

export function BankIcon(props: DrawnIconProps) {
  return <LineIcon {...props} shapes={bankShapes} />
}
