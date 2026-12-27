import { ROUND_MILLISECONDS } from './loop'

// The styles choose two or three boxes a row, so nothing here knows how many.
// With this delay no four neighbors change within one second in either.
const NEIGHBOR_DELAY_MILLISECONDS = 360

// Places are counted from the first box. No box waits longer than one round.
export function readStartTime(place: number): number {
  return (place * NEIGHBOR_DELAY_MILLISECONDS) % ROUND_MILLISECONDS
}
