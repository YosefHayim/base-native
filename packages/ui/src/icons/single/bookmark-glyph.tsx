// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const bookmarkShapes = [
  line('M6 7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v13l-6-4.5L6 20z'),
]

export function BookmarkIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={bookmarkShapes} />
}
