// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const starShapes = [
  line('M12 3.75l2.53 5.52 6.03.7-4.47 4.11 1.2 5.95L12 17.05l-5.29 2.98 1.2-5.95-4.47-4.11 6.03-.7z'),
]

export function StarIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={starShapes} />
}
