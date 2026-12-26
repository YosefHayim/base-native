import { Animated } from 'react-native'
import { afterEach, expect, test, vi } from 'vitest'

import { Illustration, IllustrationIcon } from './illustration'

const person = { wantsLessMotion: false }

vi.mock('./use-reduced-motion', function answerForThePerson() {
  return {
    useReducedMotion: function readChoice() {
      return person.wantsLessMotion
    },
  }
})

// The control is called as a plain function, so React's hooks have no renderer.
vi.mock('react', async function useStillHooks(importReact) {
  const react = await importReact<typeof import('react')>()

  return {
    ...react,
    useEffect: function runAtOnce(runEffect: () => void) {
      runEffect()
    },
    useMemo: function describeAtOnce(describe: () => unknown) {
      return describe()
    },
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useState: function keepState(createStart: () => unknown) {
      return [createStart()]
    },
    useSyncExternalStore: function readFirstAnswer(
      _follow: unknown,
      _readNow: unknown,
      readFirst: () => unknown,
    ) {
      return readFirst()
    },
  }
})

function countMovements(showPicture: () => { props: unknown }) {
  const startMovement = vi.spyOn(Animated, 'timing')

  showPicture()

  return startMovement.mock.calls.length
}

function showPicture() {
  return Illustration({ subject: 'bell' })
}

function showPictureThatMayNotMove() {
  return Illustration({ subject: 'bell', animated: false })
}

function pressPicture() {
  const picture = showPicture()

  picture.props.children.props.onStartShouldSetResponder()

  return picture
}

function showIcon() {
  return IllustrationIcon({ subject: 'bell' })
}

afterEach(function forgetThePerson() {
  person.wantsLessMotion = false
  vi.restoreAllMocks()
})

test('a scene tells its story, and answers a press on top of it', function moves() {
  const storyOnly = countMovements(showPicture)

  vi.restoreAllMocks()

  expect(storyOnly).toBeGreaterThan(0)
  expect(countMovements(pressPicture)).toBe(storyOnly + 1)
})

test('nothing moves when the person wants less motion, not even after a press', function staysCalm() {
  person.wantsLessMotion = true

  expect(countMovements(pressPicture)).toBe(0)
})

test('a scene stands still when the app asks for it', function standsStill() {
  expect(countMovements(showPictureThatMayNotMove)).toBe(0)
})

test('the small icon never moves', function iconStandsStill() {
  expect(countMovements(showIcon)).toBe(0)
})
