// Written from the drawings by single-icons.test.mjs. Do not change it here.
import { DrawnIcon, type DrawnIconProps } from '../drawn-icon'
import { line } from '../icon-shapes'

export const puzzleShapes = [
  line('M4 9.5a2 2 0 0 1 2-2h2.2a2.4 2.4 0 1 1 4.6 0h1.7a2 2 0 0 1 2 2v1.7a2.4 2.4 0 1 1 0 4.6V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z'),
]

export function PuzzleIcon(props: DrawnIconProps) {
  return <DrawnIcon {...props} shapes={puzzleShapes} />
}
