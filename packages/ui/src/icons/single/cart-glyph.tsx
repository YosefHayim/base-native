// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, dot, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const cartShapes = [
  line('M3.5 4.5h1.7a1.5 1.5 0 0 1 1.5 1.2l1.6 7.85a1.5 1.5 0 0 0 1.5 1.2h7.35a1.5 1.5 0 0 0 1.45-1.15l1.65-6.1H7.05'),
  dot(9.75, 18.75),
  dot(17, 18.75),
]

export function CartIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={cartShapes} />
}
