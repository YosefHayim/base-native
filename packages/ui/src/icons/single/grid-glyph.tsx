// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box } from '../icon-shapes'

export const gridShapes = [
  box({ x: 4, y: 4, width: 6.5, height: 6.5, corner: 2 }),
  box({ x: 13.5, y: 4, width: 6.5, height: 6.5, corner: 2 }),
  box({ x: 4, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
  box({ x: 13.5, y: 13.5, width: 6.5, height: 6.5, corner: 2 }),
]

export function GridIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={gridShapes} />
}
