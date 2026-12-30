// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const playShapes = [
  line('M6.25 5.75v12.5a1.5 1.5 0 0 0 2.27 1.29l10.3-6.25a1.5 1.5 0 0 0 0-2.58L8.52 4.46a1.5 1.5 0 0 0-2.27 1.29z'),
]

export function PlayIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={playShapes} />
}
