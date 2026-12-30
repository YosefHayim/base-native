// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const pinShapes = [
  line('M8.5 4h7l-.75 6L18 13.25V15H6v-1.75L9.25 10zM12 15v5.5'),
]

export function PinIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={pinShapes} />
}
