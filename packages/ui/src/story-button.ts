import { drawRoundButton } from './scene-button'
import { readShare, round, settle, shake } from './scene-motion'
import type { PlacedSceneMoment, SceneArt } from './theme-scene'

interface StoryButton {
  seconds: number
  // The new theme has reached the button.
  changesAt: number
  // Somebody has come home into the button.
  homeAt: number
  end: number
}

const CHANGE_SECONDS = 0.14

// The button stays at its place above both pages, always with a sun or a moon.
// It gives way when somebody leaves it or comes home, and settles.
export function drawStoryButton(
  { seconds, changesAt, homeAt, end }: StoryButton,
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
    secondsSince: seconds - changesAt,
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

  const shapes = drawRoundButton({
    place: button,
    turned: moonShare,
    isMirrored,
    wide: 1 + squeezed * 0.12,
    high: 1 - squeezed * 0.16,
    rotation: (1 - changed) * newShare * 40,
  })

  if (newShare == 1) {
    return [{ place: 'over-both', theme: newTheme, shapes }]
  }

  const oldButton: SceneArt = { place: 'over-both', theme: oldTheme, shapes }

  if (newShare == 0) {
    return [oldButton]
  }

  // The new one fades in above the old one, so the button is never empty.
  const newButton: SceneArt = {
    place: 'over-both',
    theme: newTheme,
    shapes: shapes.map(function fadeIn(shape) {
      return { ...shape, opacity: round(newShare) }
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
