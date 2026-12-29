import { useEffect, useRef, useState } from 'react'
import { Animated } from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { LIQUID_FEEL } from '../motion/liquid-body'
import type { PilePlace } from './toast-pile-places'

interface Pull {
  stiffness: number
  damping: number
}

// Moves a toast to its place in the pile. Null is a toast that lies in none.
export function usePilePlace(place: PilePlace | null) {
  const timeScale = useTimeScale()
  const isFirst = useRef(true)
  const [shift] = useState(createValueAt(0))
  const [across] = useState(createValueAt(1))
  const [down] = useState(createValueAt(1))
  const [seen] = useState(createValueAt(1))
  const [words] = useState(createValueAt(1))

  const wantedShift = place?.shift ?? 0
  const wantedAcross = place?.acrossScale ?? 1
  const wantedDown = place?.downScale ?? 1
  const wantedWords = place?.wordsShare ?? 1
  let wantedSeen = 1

  if (place?.isSeen == false) {
    wantedSeen = 0
  }

  useEffect(
    function moveToPlace() {
      // A new toast lies in front, and has nowhere to go.
      if (isFirst.current) {
        isFirst.current = false
        return
      }

      function follow(
        value: Animated.Value,
        goal: number,
        { stiffness, damping }: Pull = LIQUID_FEEL.following,
      ) {
        if (timeScale == 0) {
          value.setValue(goal)
          return
        }

        // The same movement in a calm app, only slower.
        Animated.spring(value, {
          toValue: goal,
          stiffness: stiffness / timeScale ** 2,
          damping: (2 * damping * Math.sqrt(stiffness)) / timeScale,
          mass: 1,
          useNativeDriver: canUseNativeDriver(),
        }).start()
      }

      follow(shift, wantedShift)
      follow(across, wantedAcross)
      follow(down, wantedDown)
      follow(seen, wantedSeen)
      follow(words, wantedWords, LIQUID_FEEL.quick)
    },
    [
      words,
      wantedWords,
      shift,
      across,
      down,
      seen,
      wantedShift,
      wantedAcross,
      wantedDown,
      wantedSeen,
      timeScale,
    ],
  )

  return {
    room: {
      opacity: seen,
      transform: [{ translateY: shift }, { scaleX: across }, { scaleY: down }],
    },
    words: { opacity: words },
  }
}

function createValueAt(first: number) {
  return function createValue() {
    return new Animated.Value(first)
  }
}
