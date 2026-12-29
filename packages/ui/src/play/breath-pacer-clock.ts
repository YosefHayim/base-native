import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Animated, AppState, type AppStateStatus, Easing } from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import {
  type BreathParts,
  type BreathPhase,
  carryPlace,
  findPart,
  readRoundLength,
} from './breath-pacer-rhythm'

interface BreathOptions {
  parts: BreathParts
  rounds: number
  isRunning: boolean
  onRoundEnd: (finishedRounds: number) => void
  onFinish: () => void
}

const LATEST_MILLISECONDS = 1500

// The open flower folds together first, and only then the first breath begins.
export const SETTLE_MILLISECONDS = 1100

// The clock of the phone says where the breath is, and one steady movement for
// each round draws it. So shape, word and bead never drift apart.
export function useBreath({
  parts,
  rounds,
  isRunning,
  onRoundEnd,
  onFinish,
}: BreathOptions) {
  const isAppAway = useIsAppAway()
  const [phase, setPhase] = useState<BreathPhase>('in')
  const [hasBegun, setHasBegun] = useState(false)
  const [hasFinished, setHasFinished] = useState(false)
  const breath = useRef({ parts, place: 0, finishedRounds: 0 })
  const place = useAnimatedValue(0)

  // An app that leaves running on after the end doesn't begin again by accident.
  const isMoving = isRunning && isAppAway == false && hasFinished == false

  if (hasFinished && isRunning == false) {
    setHasFinished(false)
  }

  const showPhase = useEffectEvent(function showPhase(nextPhase: BreathPhase) {
    setPhase(nextPhase)
    setHasBegun(hasBegun || isMoving)
  })

  const endRound = useEffectEvent(function endRound() {
    breath.current.finishedRounds += 1

    const { finishedRounds } = breath.current
    const isLastRound = finishedRounds >= rounds

    onRoundEnd(finishedRounds)

    if (isLastRound) {
      breath.current = { parts, place: 0, finishedRounds: 0 }
      place.setValue(0)
      setPhase('in')
      setHasBegun(false)
      setHasFinished(true)
      onFinish()
    }

    return isLastRound
  })

  useEffect(
    function breathe() {
      const roundLength = readRoundLength(parts)
      const firstPlace = carryPlace({
        place: breath.current.place,
        oldParts: breath.current.parts,
        newParts: parts,
      })

      breath.current.parts = parts
      breath.current.place = firstPlace
      place.setValue(firstPlace)

      if (isMoving == false) {
        showPhase(findPart(parts, firstPlace).phase)
        return
      }

      const isFirstBreath =
        firstPlace == 0 && breath.current.finishedRounds == 0

      let roundStart = Date.now() - firstPlace
      let nextPart: ReturnType<typeof setTimeout>
      let isOver = false

      if (isFirstBreath) {
        roundStart += SETTLE_MILLISECONDS
      }

      function readPlace() {
        const passed = Date.now() - roundStart

        return Math.min(Math.max(passed, 0), roundLength)
      }

      function moveToRoundEnd() {
        const placeNow = readPlace()

        place.setValue(placeNow)

        const moving = Animated.timing(place, {
          toValue: roundLength,
          delay: Math.max(roundStart - Date.now(), 0),
          duration: roundLength - placeNow,
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: canUseNativeDriver(),
        })

        moving.start()
      }

      function showPart() {
        const part = findPart(parts, readPlace())
        const partEnd = roundStart + part.end

        function endPart() {
          const lateBy = Date.now() - partEnd
          const isPartOfRound = part.end < roundLength

          // A computer that slept goes on where it stopped.
          if (lateBy > LATEST_MILLISECONDS) {
            roundStart += lateBy
            moveToRoundEnd()
          }

          if (isPartOfRound) {
            showPart()
            return
          }

          roundStart += roundLength
          isOver = endRound()

          if (isOver == false) {
            moveToRoundEnd()
            showPart()
          }
        }

        showPhase(part.phase)
        nextPart = setTimeout(endPart, partEnd - Date.now())
      }

      moveToRoundEnd()
      showPart()

      return function standStill() {
        clearTimeout(nextPart)
        place.stopAnimation()

        if (isOver == false) {
          breath.current.place = readPlace()
        }
      }
    },
    [isMoving, parts, place],
  )

  return { place, phase, hasBegun }
}

function useIsAppAway(): boolean {
  const [isAppAway, setIsAppAway] = useState(false)

  useEffect(function followApp() {
    function rememberApp(appState: AppStateStatus) {
      setIsAppAway(appState == 'background')
    }

    const subscription = AppState.addEventListener('change', rememberApp)

    return function stopFollowing() {
      subscription.remove()
    }
  }, [])

  return isAppAway
}
