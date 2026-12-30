// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const volumeShapes = [
  line('M4 9.5h3.5l4.5-4v13l-4.5-4H4z'),
  line('M15 9.25a3.9 3.9 0 0 1 0 5.5M17.75 6.5a7.78 7.78 0 0 1 0 11'),
]

export function VolumeIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={volumeShapes} />
}
