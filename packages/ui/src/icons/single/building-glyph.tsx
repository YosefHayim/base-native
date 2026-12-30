// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { box, line } from '../icon-shapes'

export const buildingShapes = [
  box({ x: 5, y: 3.5, width: 14, height: 17, corner: 3 }),
  line('M9 8h1M14 8h1M9 12h1M14 12h1M10 20.5v-4h4v4'),
]

export function BuildingIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={buildingShapes} />
}
