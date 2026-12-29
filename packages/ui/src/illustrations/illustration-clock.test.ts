import { Animated, AppState } from 'react-native'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { Illustration, IllustrationIcon } from './illustration'

const person = { wantsLessMotion: false, hasScrolledAway: false }

vi.mock('../hooks/use-reduced-motion', function answerForThePerson() {
  return {
    useReducedMotion: function readChoice() {
      return person.wantsLessMotion
    },
  }
})

vi.mock('./illustration-on-screen', function answerForThePage() {
  return {
    useIsOnScreen: function readPlace() {
      return person.hasScrolledAway == false
    },
  }
})

// What React keeps for a control between two drawings.
interface Page {
  kept: unknown[]
  nextPlace: number
  cleanups: (() => void)[]
}

const page = vi.hoisted(function openPage(): Page {
  return { kept: [], nextPlace: 0, cleanups: [] }
})

// The control is called as a plain function, so React's hooks have no renderer.
vi.mock('react', async function useStillHooks(importReact) {
  const react = await importReact<typeof import('react')>()

  function keep(createStart: () => unknown) {
    const place = page.nextPlace

    page.nextPlace += 1

    if (place in page.kept == false) {
      page.kept[place] = createStart()
    }

    return page.kept[place]
  }

  return {
    ...react,
    useEffect: function runAtOnce(runEffect: () => (() => void) | undefined) {
      const cleanUp = runEffect()

      if (cleanUp != null) {
        page.cleanups.push(cleanUp)
      }
    },
    useMemo: function describeAtOnce(describe: () => unknown) {
      return describe()
    },
    useRef: function keepRef(current: unknown) {
      return keep(function createRef() {
        return { current }
      })
    },
    useState: function keepState(createStart: () => unknown) {
      return [keep(createStart)]
    },
    useSyncExternalStore: function readAnswer(
      _follow: unknown,
      readNow: () => unknown,
    ) {
      return readNow()
    },
  }
})

const running = new Set<Animated.TimingAnimationConfig>()

function rememberMovement(
  _clock: unknown,
  settings: Animated.TimingAnimationConfig,
) {
  return {
    start() {
      running.add(settings)
    },
    stop() {
      running.delete(settings)
    },
    reset() {},
  }
}

function leavePage() {
  for (const cleanUp of page.cleanups) {
    cleanUp()
  }

  page.cleanups = []
  page.nextPlace = 0
}

// Shows the picture as it is now, also when it was already there.
function show(drawPicture: () => unknown) {
  leavePage()
  drawPicture()

  return [...running].map(function readSeconds({ duration = 0 }) {
    return duration / 1000
  })
}

function drawPicture() {
  return Illustration({ subject: 'bell' })
}

function drawPictureThatMayNotMove() {
  return Illustration({ subject: 'bell', animated: false })
}

function drawAndPressTwice() {
  const picture = drawPicture()
  const { onStartShouldSetResponder } = picture.props.children.props

  onStartShouldSetResponder()
  onStartShouldSetResponder()
}

function drawIcon() {
  return IllustrationIcon({ subject: 'bell' })
}

function stopAt(share: number) {
  vi.spyOn(Animated.Value.prototype, 'stopAnimation').mockImplementation(
    function tellPlace(rememberPlace) {
      rememberPlace?.(share)
    },
  )
}

beforeEach(function followMovements() {
  vi.spyOn(Animated, 'timing').mockImplementation(rememberMovement)
})

afterEach(function openNewPage() {
  leavePage()
  page.kept = []
  running.clear()
  person.wantsLessMotion = false
  person.hasScrolledAway = false
  AppState.currentState = 'active'
  vi.restoreAllMocks()
})

test('a scene tells its story of 8 seconds', function tellsStory() {
  expect(show(drawPicture)).toEqual([8])
})

test('a press is answered on top of the story, and only once at a time', function answers() {
  expect(show(drawAndPressTwice)).toEqual([8, 1.2])
})

test('a press goes on to the card or the list around the picture', function letsTouchGo() {
  const { onStartShouldSetResponder } = drawPicture().props.children.props
  const keepsTheTouch = onStartShouldSetResponder()

  expect(keepsTheTouch).toBe(false)
})

test('nothing moves when the person wants less motion, not even after a press', function staysCalm() {
  person.wantsLessMotion = true

  expect(show(drawAndPressTwice)).toEqual([])
})

test('a scene stands still when the app asks for it', function standsStill() {
  expect(show(drawPictureThatMayNotMove)).toEqual([])
})

test('the small icon never moves', function iconStandsStill() {
  expect(show(drawIcon)).toEqual([])
})

test('a scene rests while the app is in the background', function restsInBackground() {
  show(drawPicture)
  AppState.currentState = 'background'

  expect(show(drawPicture)).toEqual([])
})

test('a scene that is scrolled away rests, and goes on where it was', function goesOn() {
  show(drawPicture)
  stopAt(0.25)
  person.hasScrolledAway = true

  expect(show(drawPicture)).toEqual([])

  person.hasScrolledAway = false

  expect(show(drawPicture)).toEqual([6])
})

test('a page that closes leaves no movement behind', function cleansUp() {
  show(drawPicture)
  leavePage()

  expect(running.size).toBe(0)
})
