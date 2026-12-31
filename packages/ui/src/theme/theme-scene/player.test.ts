import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { skeletonScene } from './skeleton-scene'
import type { ScenePicture, ThemeScene } from './theme-scene'
import { createScenePlayer, type ThemeOfScene } from './theme-scene-player'
import { THEME_SCENES } from './theme-scenes'

const FRAME_SECONDS = 1 / 60
const SCREEN = { width: 390, height: 844, button: { x: 354, y: 60 } }

interface SeenByVisitor {
  theme: ThemeOfScene
  areBothPagesOpen: boolean
  picture: ScenePicture | null
}

// A phone without a screen: it only remembers its theme.
function openTheatre({
  scene,
  startTheme = 'light',
  canShowBothPages = true,
  doPagesAnswer = true,
  isButtonSeen = true,
}: {
  scene: ThemeScene
  startTheme?: ThemeOfScene
  canShowBothPages?: boolean
  doPagesAnswer?: boolean
  isButtonSeen?: boolean
}) {
  const seen: SeenByVisitor = {
    theme: startTheme,
    areBothPagesOpen: false,
    picture: null,
  }

  const player = createScenePlayer({
    scene,

    readTimeScale() {
      return 1
    },

    stage: {
      show({ picture }) {
        seen.picture = picture
      },

      measure() {
        if (isButtonSeen) {
          return SCREEN
        }

        return null
      },

      readAppTheme() {
        return seen.theme
      },

      async openPages() {
        if (doPagesAnswer == false) {
          await new Promise(function neverAnswer() {})
        }

        seen.areBothPagesOpen = canShowBothPages

        return canShowBothPages
      },

      async closePages(theme) {
        if (doPagesAnswer == false) {
          await new Promise(function neverAnswer() {})
        }

        seen.theme = theme
        seen.areBothPagesOpen = false
      },

      clear(theme) {
        seen.theme = theme
        seen.areBothPagesOpen = false
      },
    },
  })

  async function playSeconds(seconds: number) {
    const frames = Math.round(seconds / FRAME_SECONDS)

    for (const _frame of Array(frames).keys()) {
      player.moveForward(FRAME_SECONDS)
      await letPagesChange()
    }
  }

  return { player, seen, playSeconds }
}

async function letPagesChange() {
  await Promise.resolve()
  await Promise.resolve()
}

const EVERY_SCENE_IN_BOTH_THEMES = THEME_SCENES.flatMap(
  function startInBothThemes(scene) {
    return [
      { scene, name: scene.name, startTheme: 'light' as const },
      { scene, name: scene.name, startTheme: 'dark' as const },
    ]
  },
)

describe.each(EVERY_SCENE_IN_BOTH_THEMES)(
  'the $name scene from $startTheme',
  function describePresses({ scene, startTheme }) {
    test('one press ends in the other theme', async function changes() {
      const { player, seen, playSeconds } = openTheatre({ scene, startTheme })

      player.press()
      await playSeconds(4)

      expect(seen.theme).not.toBe(startTheme)
      expect(seen.areBothPagesOpen).toBe(false)
    })

    test.each([0.1, 0.9, 1.9])(
      'a second press after %s seconds ends in the first theme',
      async function comesBack(secondsBetween) {
        const { player, seen, playSeconds } = openTheatre({ scene, startTheme })

        player.press()
        await playSeconds(secondsBetween)
        player.press()

        expect(player.readLastTheme()).toBe(startTheme)

        await playSeconds(7)

        expect(seen.theme).toBe(startTheme)
        expect(seen.areBothPagesOpen).toBe(false)
      },
    )

    test('a third press ends in the other theme again', async function changesAgain() {
      const { player, seen, playSeconds } = openTheatre({ scene, startTheme })

      player.press()
      await playSeconds(0.8)
      player.press()
      await playSeconds(0.1)
      player.press()
      await playSeconds(7)

      expect(seen.theme).not.toBe(startTheme)
      expect(seen.areBothPagesOpen).toBe(false)
    })
  },
)

describe.each(['light', 'dark'] as const)(
  'a press on every scene from %s',
  function describeFirstSteps(startTheme) {
    test.each(THEME_SCENES)(
      '$name moves within a tenth of a second, before the pages are prepared',
      async function movesAtOnce(scene) {
        const { player, seen, playSeconds } = openTheatre({ scene, startTheme })

        player.press()
        player.moveForward(0)

        const pictureAtPress = JSON.stringify(seen.picture)

        await playSeconds(0.1)

        expect(JSON.stringify(seen.picture)).not.toBe(pictureAtPress)
        expect(seen.areBothPagesOpen).toBe(false)

        await playSeconds(0.1)

        expect(seen.areBothPagesOpen).toBe(true)
      },
    )
  },
)

test('a button that left the screen still changes the theme', async function changesUnseen() {
  const { player, seen } = openTheatre({
    scene: skeletonScene,
    canShowBothPages: false,
    isButtonSeen: false,
  })

  player.press()
  await letPagesChange()

  expect(seen.theme).toBe('dark')
})

test('a screen that can not show both pages just changes the theme', async function changesPlainly() {
  const { player, seen, playSeconds } = openTheatre({
    scene: skeletonScene,
    canShowBothPages: false,
  })

  player.press()
  await playSeconds(1)

  expect(seen.theme).toBe('dark')
  expect(player.moveForward(FRAME_SECONDS)).toBe(false)
})

describe('a pulled rope', function describeRope() {
  async function pullTo(y: number) {
    const { player, seen, playSeconds } = openTheatre({ scene: skeletonScene })

    player.pull({ x: 280, y: 90 })
    await playSeconds(0.2)
    player.pull({ x: 280, y })
    await playSeconds(0.6)
    player.letGo()
    await playSeconds(1.5)

    return seen
  }

  test('let go far down, it changes the theme', async function finishes() {
    const { theme, areBothPagesOpen } = await pullTo(500)

    expect(theme).toBe('dark')
    expect(areBothPagesOpen).toBe(false)
  })

  test('let go near the top, it changes nothing', async function rollsUp() {
    const { theme, areBothPagesOpen } = await pullTo(180)

    expect(theme).toBe('light')
    expect(areBothPagesOpen).toBe(false)
  })
})

describe('pages that never answer', function describeLastSafety() {
  beforeEach(function stopTheClock() {
    vi.useFakeTimers()
  })

  afterEach(function startTheClock() {
    vi.useRealTimers()
  })

  test.each(THEME_SCENES)(
    '$name gives the page back one second after its longest time',
    async function givesBack(scene) {
      const { player, seen } = openTheatre({ scene, doPagesAnswer: false })
      const longestTime = Math.max(scene.secondsToDark, scene.secondsToLight)

      player.press()
      await vi.advanceTimersByTimeAsync((longestTime + 1) * 1000)

      expect(seen.theme).toBe('dark')
      expect(player.moveForward(FRAME_SECONDS)).toBe(false)
    },
  )

  test('a rope that was only flicked leaves the first theme', async function keepsTheme() {
    const { player, seen } = openTheatre({
      scene: skeletonScene,
      doPagesAnswer: false,
    })

    player.pull({ x: 280, y: 90 })
    player.moveForward(FRAME_SECONDS)
    player.letGo()
    await vi.advanceTimersByTimeAsync(10_000)

    expect(seen.theme).toBe('light')
    expect(player.moveForward(FRAME_SECONDS)).toBe(false)
  })
})

test('a button that leaves in the middle starts nothing any more', async function leaves() {
  const { player, seen, playSeconds } = openTheatre({ scene: skeletonScene })

  player.press()
  player.endAtOnce()
  player.leave()
  await playSeconds(1)

  expect(seen).toMatchObject({ theme: 'dark', areBothPagesOpen: false })
})

test('nothing moves any more when nobody points at the button', async function comesToRest() {
  const { player, playSeconds } = openTheatre({ scene: skeletonScene })

  player.pointAt(true)
  await playSeconds(1)
  expect(player.moveForward(FRAME_SECONDS)).toBe(true)

  player.pointAt(false)
  await playSeconds(3)
  expect(player.moveForward(FRAME_SECONDS)).toBe(false)
})
