import type { ThemeScene } from 'touchmade/theme-scene'
import type { ThemeMode } from 'touchmade/theme-toggle'

export interface EffectMoment {
  newTheme: ThemeMode
  progress: number
}

// The same time as the toggle takes when no duration is given.
export const MOVE_MILLISECONDS = 800
export const REST_MILLISECONDS = 1000

const CHANGE_MILLISECONDS = MOVE_MILLISECONDS + REST_MILLISECONDS
export const ROUND_MILLISECONDS = CHANGE_MILLISECONDS * 2

// With reduce motion every box stands still here.
export const HALFWAY_TO_DARK: EffectMoment = { newTheme: 'dark', progress: 0.5 }

// Every box goes to dark, rests, goes back to light and rests. Until its start
// time it is light.
export function readEffectMoment(
  clockMilliseconds: number,
  startTime: number,
): EffectMoment {
  const ownMilliseconds = clockMilliseconds - startTime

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

interface SceneRound {
  clockMilliseconds: number
  startTime: number
  scene: Pick<ThemeScene, 'secondsToDark' | 'secondsToLight'>
}

// The longest scene takes 2.5 seconds, so even that one rests a moment.
const SCENE_CHANGE_MILLISECONDS = 3200
export const SCENE_ROUND_MILLISECONDS = SCENE_CHANGE_MILLISECONDS * 2

// The theme whose movement a box left out, because the whole page was moving.
export interface LeftOutMovement {
  newTheme: ThemeMode | null
}

// While a scene plays on the whole page, a box shows the end of its movement.
// Afterwards it stays there until its round has come that far, so nothing jumps.
export function calmDown(
  moment: EffectMoment,
  leftOut: LeftOutMovement,
  isPagePlaying: boolean,
): EffectMoment {
  if (isPagePlaying) {
    leftOut.newTheme = moment.newTheme
  }

  if (leftOut.newTheme == moment.newTheme && moment.progress < 1) {
    return { newTheme: moment.newTheme, progress: 1 }
  }

  if (isPagePlaying == false) {
    leftOut.newTheme = null
  }

  return moment
}

// Every scene takes its own time, and the longer ones rest a little less. So all
// stay in step, and the wall never falls asleep.
export function readSceneMoment({
  clockMilliseconds,
  startTime,
  scene,
}: SceneRound): EffectMoment {
  const toDark = scene.secondsToDark * 1000
  const toLight = scene.secondsToLight * 1000
  const ownMilliseconds = clockMilliseconds - startTime

  if (ownMilliseconds < 0) {
    return { newTheme: 'light', progress: 1 }
  }

  const passedInRound = ownMilliseconds % SCENE_ROUND_MILLISECONDS

  if (passedInRound < SCENE_CHANGE_MILLISECONDS) {
    return { newTheme: 'dark', progress: Math.min(passedInRound / toDark, 1) }
  }

  const passedSinceDark = passedInRound - SCENE_CHANGE_MILLISECONDS

  return { newTheme: 'light', progress: Math.min(passedSinceDark / toLight, 1) }
}

function readProgress(passedMilliseconds: number): number {
  return Math.min(passedMilliseconds / MOVE_MILLISECONDS, 1)
}
