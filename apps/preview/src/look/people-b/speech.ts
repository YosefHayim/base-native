import { useEffect, useState } from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import type { MouthPiece } from './face-parts'
import { MOUTHS } from './face-parts'

const TALKING_LIP =
  'M77 124.800C82 124 86 121.900 89 123.200C92.500 121.900 98 124 104.800 124.200C98 127 84 127.300 77 124.800Z'

export const SPOKEN_SHAPES = {
  rest: MOUTHS.smile,
  small: [
    {
      tone: 'inside',
      path: 'M79 125.300C84 127 97 127 103 124.800C99.500 131.500 84 131.800 79 125.300Z',
    },
    { tone: 'lip', path: TALKING_LIP },
    {
      tone: 'lipLight',
      path: 'M79.500 128C85 131.300 97 131.300 102.300 127.500C98.500 136 84.500 136.300 79.500 128Z',
    },
    {
      tone: 'fold',
      path: 'M84.500 138.500C88.500 140.300 94 140.200 98 137.800C95 142 87.500 142.500 84.500 138.500Z',
    },
  ],
  open: [
    {
      tone: 'inside',
      path: 'M78.500 124.700C84 126 97 126 103.300 124.200C102 131.500 97 134.600 90.500 134.600C84 134.600 80 131.500 78.500 124.700Z',
    },
    {
      tone: 'teeth',
      path: 'M80.500 125C86 126.400 96 126.300 101.800 124.600C100.300 128.400 96 129.500 90.800 129.500C85.500 129.500 82 128.400 80.500 125Z',
    },
    { tone: 'lip', path: TALKING_LIP },
    {
      tone: 'lipLight',
      path: 'M80 129.500C84.500 135 97 135 102 129C99 139.700 83 140.200 80 129.500Z',
    },
    {
      tone: 'fold',
      path: 'M85 141.300C88.500 142.700 94 142.600 97.500 140.700C94.500 144.300 88 144.600 85 141.300Z',
    },
  ],
  round: [
    {
      tone: 'inside',
      path: 'M83.500 125.200C88 126.300 94 126.200 98.500 124.900C98.500 129.600 95.500 132 91 132C86.500 132 83.500 129.700 83.500 125.200Z',
    },
    {
      tone: 'lip',
      path: 'M80 125.500C84 122.600 87 121 89.500 122.300C92.500 121 97.500 122.400 102 125C97 127 85.500 127.300 80 125.500Z',
    },
    {
      tone: 'lipLight',
      path: 'M81.500 128.300C85.500 133 96.500 133 100.500 127.800C98.500 137.500 83.500 137.900 81.500 128.300Z',
    },
    {
      tone: 'fold',
      path: 'M85 139.500C88.500 141 94 140.900 97.500 139C94.500 142.700 88 143 85 139.500Z',
    },
  ],
} satisfies Record<string, readonly MouthPiece[]>

export type SpokenShape = keyof typeof SPOKEN_SHAPES

const LOUDNESS = { rest: 0, small: 0.35, open: 0.85, round: 0.6 }

const MOVING_SHAPES: readonly SpokenShape[] = [
  'small',
  'small',
  'small',
  'open',
  'rest',
  'rest',
  'round',
]

const SHORTEST_SOUND = 85
const LONGEST_SOUND = 165
const SHORTEST_PAUSE = 900
const LONGEST_PAUSE = 3200
const FEWEST_SOUNDS = 7
const MOST_SOUNDS = 24

function pickBetween(least: number, most: number) {
  return least + Math.random() * (most - least)
}

function pickNextShape(shape: SpokenShape): SpokenShape {
  const others = MOVING_SHAPES.filter(function isAnother(candidate) {
    return candidate != shape
  })
  const place = Math.floor(Math.random() * others.length)

  return others[place] ?? 'small'
}

// Sentences of uneven length with uneven pauses, so nobody hears a loop.
export function useSpeech() {
  const isMotionReduced = useReducedMotion()
  const [shape, setShape] = useState<SpokenShape>('rest')

  useEffect(
    function talk() {
      if (isMotionReduced) {
        return undefined
      }

      let soundsLeft = Math.round(pickBetween(FEWEST_SOUNDS, MOST_SOUNDS))
      let nextSound = setTimeout(saySound, SHORTEST_PAUSE)

      function saySound() {
        if (soundsLeft == 0) {
          soundsLeft = Math.round(pickBetween(FEWEST_SOUNDS, MOST_SOUNDS))
          setShape('rest')
          nextSound = setTimeout(
            saySound,
            pickBetween(SHORTEST_PAUSE, LONGEST_PAUSE),
          )

          return
        }

        soundsLeft -= 1
        setShape(pickNextShape)
        nextSound = setTimeout(
          saySound,
          pickBetween(SHORTEST_SOUND, LONGEST_SOUND),
        )
      }

      return function stopTalking() {
        clearTimeout(nextSound)
      }
    },
    [isMotionReduced],
  )

  return { shape, loudness: LOUDNESS[shape] }
}
