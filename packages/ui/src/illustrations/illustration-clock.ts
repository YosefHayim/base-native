import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Animated, AppState, Easing } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'

export const ANSWER_SECONDS = 1.2

interface SceneClockProps {
  isMoving: boolean
  // Off screen the story waits, and goes on where it was.
  isOnScreen: boolean
  roundSeconds: number
}

export interface SceneClock {
  // Both run from 0 to 1: the story again and again, the answer once a press.
  story: Animated.Value
  answer: Animated.Value
  playAnswer: () => void
}

function createClock() {
  return new Animated.Value(0)
}

export function useSceneClock({
  isMoving,
  isOnScreen,
  roundSeconds,
}: SceneClockProps): SceneClock {
  const isAppShown = useIsAppShown()
  const isPlaying = isMoving && isOnScreen && isAppShown
  const [story] = useState(createClock)
  const [answer] = useState(createClock)
  const stoppedAt = useRef(0)
  const isAnswering = useRef(false)

  useEffect(
    function standStill() {
      if (isMoving) {
        return
      }

      story.setValue(0)
      answer.setValue(0)

      // A phone tells the place a moment later. Asking again after the reset
      // makes sure the last thing it tells is the beginning.
      story.stopAnimation(function rememberBeginning(share) {
        stoppedAt.current = share
      })
    },
    [answer, isMoving, story],
  )

  useEffect(
    function playStory() {
      if (isPlaying == false) {
        return
      }

      function planRound(startShare: number) {
        return Animated.timing(story, {
          toValue: 1,
          duration: (1 - startShare) * roundSeconds * 1000,
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: canUseNativeDriver(),
        })
      }

      const restOfRound = planRound(stoppedAt.current)
      const nextRounds = Animated.loop(planRound(0))

      restOfRound.start(function playOn({ finished }) {
        if (finished) {
          story.setValue(0)
          nextRounds.start()
        }
      })

      return function pauseStory() {
        story.stopAnimation(function rememberPlace(share) {
          stoppedAt.current = share
        })

        restOfRound.stop()
        nextRounds.stop()
      }
    },
    [isPlaying, roundSeconds, story],
  )

  function playAnswer() {
    if (isMoving == false || isAnswering.current) {
      return
    }

    isAnswering.current = true
    answer.setValue(0)

    const once = Animated.timing(answer, {
      toValue: 1,
      duration: ANSWER_SECONDS * 1000,
      easing: Easing.linear,
      isInteraction: false,
      useNativeDriver: canUseNativeDriver(),
    })

    once.start(function allowNextAnswer() {
      isAnswering.current = false
    })
  }

  return { story, answer, playAnswer }
}

// On the web this also covers a tab that is not in front.
function useIsAppShown(): boolean {
  return useSyncExternalStore(followApp, readIsAppShown, isShownOnServer)
}

function followApp(updateScreen: () => void) {
  const subscription = AppState.addEventListener('change', updateScreen)

  return function stopFollowing() {
    subscription.remove()
  }
}

function readIsAppShown(): boolean {
  return AppState.currentState != 'background'
}

function isShownOnServer(): boolean {
  return true
}
