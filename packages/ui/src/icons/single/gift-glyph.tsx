// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const giftShapes = [
  box({ x: 3.5, y: 8, width: 17, height: 4.5, corner: 1.5 }),
  line('M5 12.5V18a2.5 2.5 0 0 0 2.5 2.5h9A2.5 2.5 0 0 0 19 18v-5.5M12 8v12.5'),
  line('M12 8c-1.4-3-2.9-4.5-4.6-4.5a2.25 2.25 0 0 0 0 4.5M12 8c1.4-3 2.9-4.5 4.6-4.5a2.25 2.25 0 0 1 0 4.5'),
]

export function GiftIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={giftShapes} />
}
