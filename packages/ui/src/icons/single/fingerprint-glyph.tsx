// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const fingerprintShapes = [
  line('M5.5 15.5V11a6.5 6.5 0 0 1 13 0v2.5c0 1.4-.1 2.7-.3 4'),
  line('M8.5 18.5c.35-1.5.5-3 .5-4.5v-3a3 3 0 0 1 6 0v2.5c0 2.4-.25 4.6-.8 6.75'),
  line('M12 11v2.5c0 2.5-.35 4.75-1.05 6.9'),
]

export function FingerprintIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={fingerprintShapes} />
}
