// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const soundWaveShapes = [
  line('M4 10.5v3M8 7.5v9M12 4.5v15M16 7.5v9M20 10.5v3'),
]

export function SoundWaveIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={soundWaveShapes} />
}
