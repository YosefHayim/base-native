// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const previousShapes = [
  line('M19 6.75v10.5a1.5 1.5 0 0 1-2.3 1.26l-8-5.25a1.5 1.5 0 0 1 0-2.52l8-5.25A1.5 1.5 0 0 1 19 6.75zM5 5.25v13.5'),
]

export function PreviousIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={previousShapes} />
}
