// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const walletShapes = [
  box({ x: 3.5, y: 5.25, width: 17, height: 13.5, corner: 3.5 }),
  line('M20.5 9.5h-4a2.5 2.5 0 0 0 0 5h4'),
]

export function WalletIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={walletShapes} />
}
