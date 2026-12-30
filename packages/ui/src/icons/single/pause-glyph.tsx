// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box } from '../icon-shapes'

export const pauseShapes = [
  box({ x: 5.5, y: 4.5, width: 4.5, height: 15, corner: 1.5 }),
  box({ x: 14, y: 4.5, width: 4.5, height: 15, corner: 1.5 }),
]

export function PauseIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={pauseShapes} />
}
