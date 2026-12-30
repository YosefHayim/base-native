// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const heartShapes = [
  line('M12 20c-5-3.7-8-6.8-8-10.4a4.3 4.3 0 0 1 8-2.3 4.3 4.3 0 0 1 8 2.3c0 3.6-3 6.7-8 10.4z'),
]

export function HeartIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={heartShapes} />
}
