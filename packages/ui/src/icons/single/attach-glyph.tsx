// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const attachShapes = [
  line('M18.6 12.7l-5.3 5.3a5 5 0 0 1-7.07-7.07l6.19-6.18a3.25 3.25 0 0 1 4.6 4.6l-5.84 5.83a1.5 1.5 0 0 1-2.12-2.12l4.59-4.6'),
]

export function AttachIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={attachShapes} />
}
