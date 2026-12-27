import type { ThemeMode } from 'base-native/theme-toggle'

export interface EffectMoment {
  newTheme: ThemeMode
  progress: number
}

// The same time as the toggle takes when no duration is given.
export const MOVE_MILLISECONDS = 800
export const REST_MILLISECONDS = 1000
export const NEIGHBOR_DELAY_MILLISECONDS = 300

const CHANGE_MILLISECONDS = MOVE_MILLISECONDS + REST_MILLISECONDS
const ROUND_MILLISECONDS = CHANGE_MILLISECONDS * 2

// With reduce motion every box stands still here.
export const HALFWAY_TO_DARK: EffectMoment = { newTheme: 'dark', progress: 0.5 }

// Every box goes to dark, rests, goes back to light and rests. Each one starts a
// little after the box before it, and until then it is light.
export function readEffectMoment(
  clockMilliseconds: number,
  place: number,
): EffectMoment {
  const wait = (place * NEIGHBOR_DELAY_MILLISECONDS) % ROUND_MILLISECONDS
  const ownMilliseconds = clockMilliseconds - wait

  if (ownMilliseconds < 0) {
    return { newTheme: 'light', progress: 1 }
  }

  const passedInRound = ownMilliseconds % ROUND_MILLISECONDS

  if (passedInRound < CHANGE_MILLISECONDS) {
    return { newTheme: 'dark', progress: readProgress(passedInRound) }
  }

  const passedSinceDark = passedInRound - CHANGE_MILLISECONDS

  return { newTheme: 'light', progress: readProgress(passedSinceDark) }
}

function readProgress(passedMilliseconds: number): number {
  return Math.min(passedMilliseconds / MOVE_MILLISECONDS, 1)
}
