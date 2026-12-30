// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const mapShapes = [
  line('M4 6.5l5.3-2 5.4 2 5.3-2v13l-5.3 2-5.4-2-5.3 2zM9.3 4.5v13M14.7 6.5v13'),
]

export function MapIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={mapShapes} />
}
