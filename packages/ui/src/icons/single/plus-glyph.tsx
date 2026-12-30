// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const plusShapes = [
  line('M4.5 12h15M12 4.5v15'),
]

export function PlusIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={plusShapes} />
}
