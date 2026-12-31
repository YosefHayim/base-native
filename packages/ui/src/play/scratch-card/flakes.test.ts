import { Animated } from 'react-native'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { useFlakes } from './scratch-card-flakes'

const person = { wantsLessMotion: false }

vi.mock('../hooks/use-reduced-motion', function answerForThePerson() {
  return {
    useReducedMotion: function readChoice() {
      return person.wantsLessMotion
    },
  }
})

// The hook is called as a plain function, so React's hooks have no renderer.
vi.mock('react', async function useStillHooks(importReact) {
  const react = await importReact<typeof import('react')>()

  return {
    ...react,
    useRef: function keepRef(current: unknown) {
      return { current }
    },
    useState: function keepState(createStart: () => unknown) {
      return [createStart()]
    },
  }
})

function ScratchedFoil() {
  const { dropFlake } = useFlakes()

  dropFlake({ x: 100, y: 60 })
  dropFlake({ x: 160, y: 60 })

  return null
}

function countFallingFlakes() {
  const startFall = vi.spyOn(Animated, 'timing')

  ScratchedFoil()

  return startFall.mock.calls.length
}

describe('flakes of the foil', function describeFlakes() {
  afterEach(function forgetFlakes() {
    vi.restoreAllMocks()
  })

  test('fall while the finger scratches', function dropsFlakes() {
    person.wantsLessMotion = false

    expect(countFallingFlakes()).toBe(2)
  })

  test('do not fall when the person wants less motion', function dropsNothing() {
    person.wantsLessMotion = true

    expect(countFallingFlakes()).toBe(0)
  })
})
