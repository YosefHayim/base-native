// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const nextShapes = [
  line('M5 6.75v10.5a1.5 1.5 0 0 0 2.3 1.26l8-5.25a1.5 1.5 0 0 0 0-2.52l-8-5.25A1.5 1.5 0 0 0 5 6.75zM19 5.25v13.5'),
]

export function NextIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={nextShapes} />
}
