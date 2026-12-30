// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { type DrawnIconProps, line } from '../icon-shapes'
import { DrawnIcon } from '../drawn-icon'

export const bookShapes = [
  line('M12 7c-1.9-1.35-4.7-2-8.5-2v12.5c3.8 0 6.6.65 8.5 2 1.9-1.35 4.7-2 8.5-2V5c-3.8 0-6.6.65-8.5 2zM12 7v12.5'),
]

export function BookIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bookShapes} />
}
