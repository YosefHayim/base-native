import type { Corner } from '../icon/shapes'

export interface StraightLinesProps {
  lines: readonly (readonly Corner[])[]
  // The corners and the thickness are measured on a square with this side.
  squareSide: number
  thickness: number
  width: number
  height: number
  color: string
  isTurned?: boolean
}
