import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import { readShare, settle, shake } from './scene-motion'
import type { PlacedSceneMoment, SceneArt } from './theme-scene/theme-scene'

interface StoryButton {
  seconds: number
  // The new theme has reached the button.
  changesAt: number
  // The sun turns into the moon, or back. Without it, that happens together with
  // the theme.
  signChangesAt?: number
  // Somebody has come home into the button.
  homeAt: number
  end: number
}

const CHANGE_SECONDS = 0.14

// The button stays at its place above both pages, always with a sun or a moon.
// It gives way when somebody leaves it or comes home, and settles.
export function drawStoryButton(
  { seconds, changesAt, signChangesAt = changesAt, homeAt, end }: StoryButton,
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { button, isGettingDark, isMirrored } = moment
  const { oldTheme, newTheme } = pickThemes(moment)

  if (seconds >= end) {
    const turned = Number(isGettingDark)
    const shapes = drawRoundButton({ place: button, turned, isMirrored })

    return [{ place: 'over-both', theme: newTheme, shapes }]
  }

  const changed = settle({
    secondsSince: seconds - signChangesAt,
    calming: 9,
    swingsPerSecond: 1.6,
  })
  let moonShare = Math.min(changed, 1)

  if (isGettingDark == false) {
    moonShare = 1 - moonShare
  }

  const left = shake({
    secondsSince: seconds,
    calming: 11,
    swingsPerSecond: 3.4,
  })
  const cameHome = shake({
    secondsSince: seconds - homeAt,
    calming: 16,
    swingsPerSecond: 5,
  })
  const squeezed = left + cameHome
  const newShare = readShare(seconds, changesAt, changesAt + CHANGE_SECONDS)
  const signShare = readShare(
    seconds,
    signChangesAt,
    signChangesAt + CHANGE_SECONDS,
  )

  const look = {
    place: button,
    turned: moonShare,
    isMirrored,
    wide: 1 + squeezed * 0.12,
    high: 1 - squeezed * 0.16,
    rotation: (1 - changed) * signShare * 40,
  }

  if (newShare == 1) {
    const shapes = drawRoundButton(look)

    return [{ place: 'over-both', theme: newTheme, shapes }]
  }

  const oldButton: SceneArt = {
    place: 'over-both',
    theme: oldTheme,
    shapes: drawRoundButton(look),
  }

  if (newShare < 0.05) {
    return [oldButton]
  }

  // The new one grows in front of the old one. If it faded in, both signs would
  // be grey on grey for a moment, and the button would look empty.
  const high = look.high * newShare
  const middle = {
    x: button.x,
    y: button.y - SCENE_BUTTON_RADIUS * (look.high - high),
  }
  const newButton: SceneArt = {
    place: 'over-both',
    theme: newTheme,
    shapes: drawRoundButton({
      ...look,
      place: middle,
      wide: look.wide * newShare,
      high,
    }),
  }

  return [oldButton, newButton]
}

export function pickThemes({ isGettingDark }: PlacedSceneMoment) {
  if (isGettingDark) {
    return { oldTheme: 'light', newTheme: 'dark' } as const
  }

  return { oldTheme: 'dark', newTheme: 'light' } as const
}
