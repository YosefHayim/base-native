import { ROUND_MILLISECONDS, SCENE_ROUND_MILLISECONDS } from './loop'

// The styles choose two or three boxes a row, so nothing here knows how many.
// With this delay no four neighbors change within one second in either.
const NEIGHBOR_DELAY_MILLISECONDS = 360

// Steps of this share of a round never fall on the same place again, so scenes
// next to each other are always at different parts of their stories.
const NEIGHBOR_SHARE = 0.618

// Places are counted from the first box. Every box started before the page was
// opened, so the wall is awake from the first moment.
export function readStartTime(place: number): number {
  const delay = (place * NEIGHBOR_DELAY_MILLISECONDS) % ROUND_MILLISECONDS

  return delay - ROUND_MILLISECONDS
}

export function readSceneStartTime(place: number): number {
  const shareOfRound = (place * NEIGHBOR_SHARE) % 1

  return -shareOfRound * SCENE_ROUND_MILLISECONDS
}
