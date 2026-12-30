// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { dot, line } from '../icon-shapes'

export const paletteShapes = [
  line('M12 3.5a8.5 8.5 0 0 0 0 17c1.6 0 2.25-1 1.9-2.25-.55-2 .6-3.25 2.6-3.25H18c1.6 0 2.5-1.2 2.5-3A8.5 8.5 0 0 0 12 3.5z'),
  dot(7.75, 12.5),
  dot(10, 8),
  dot(15, 8.5),
]

export function PaletteIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={paletteShapes} />
}
