import { useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { MILLISECONDS_IN_SECOND } from '../dates-and-times/time-units'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { pickSecondsUntilNextTry } from './problem-screen-waits'
import type {
  ProblemKind,
  ProblemScreenWords,
  ProblemWords,
} from './problem-screen-words'

// The app's list holds all five problems. One screen shows the words of one.
export function pickProblemWords(
  kind: ProblemKind,
  words: ProblemScreenWords,
): ProblemWords {
  switch (kind) {
    case 'offline':
      return {
        ...words,
        title: words.offlineTitle,
        line: words.offlineLine,
        main: words.tryAgain,
        fixedTitle: words.offlineFixedTitle,
        failed: words.offlineFailed,
      }

    case 'update':
      return {
        ...words,
        title: words.updateTitle,
        line: words.updateLine,
        main: words.updateMain,
        goBack: words.updateGoBack,
        failed: words.updateFailed,
      }

    case 'maintenance':
      return {
        ...words,
        title: words.maintenanceTitle,
        line: words.maintenanceLine,
        main: words.maintenanceMain,
        fixedTitle: words.maintenanceFixedTitle,
        failed: words.maintenanceFailed,
      }

    case 'not-found':
      return {
        ...words,
        title: words.notFoundTitle,
        line: words.notFoundLine,
        main: words.goBack,
        failed: words.notFoundFailed,
      }

    case 'broken':
      return {
        ...words,
        title: words.brokenTitle,
        line: words.brokenLine,
        main: words.tryAgain,
        failed: words.brokenFailed,
      }
  }
}

interface ProblemRetryOptions {
  kind: ProblemKind
  words: ProblemWords
  onRetry: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
}

// Trying again, by a press or by itself while the phone is offline.
export function useProblemRetry({ kind, words, onRetry }: ProblemRetryOptions) {
  // The good news belongs to one problem. The next kind starts again.
  const [fixedKind, setFixedKind] = useState<ProblemKind | null>(null)
  const isFixed = fixedKind == kind
  const { isSending, problem, send } = useScreenSend(words.failed)

  const triesByItself = kind == 'offline' && onRetry != null

  function tryAgain() {
    if (onRetry == null) {
      return
    }

    send(async function askApp() {
      const foundProblem = await onRetry()

      if (foundProblem == null) {
        setFixedKind(kind)
        AccessibilityInfo.announceForAccessibility(words.fixedTitle)
      }

      return foundProblem
    })
  }

  // The timers keep running while the app draws this screen again.
  const latestTry = useRef(tryAgain)

  useEffect(function keepLatestTry() {
    latestTry.current = tryAgain
  })

  const secondsLeft = useNextTry({
    isOn: triesByItself && isFixed == false,
    isTrying: isSending,
    onTime: function tryByItself() {
      latestTry.current()
    },
  })

  return {
    isFixed,
    isSending,
    problem,
    triesByItself,
    secondsLeft,
    tryAgain,
  }
}

interface NextTry {
  isOn: boolean
  isTrying: boolean
  onTime: () => void
}

function useNextTry({ isOn, isTrying, onTime }: NextTry): number {
  const [failedTries, setFailedTries] = useState(0)

  const [secondsLeft, setSecondsLeft] = useState(function startWaiting() {
    return pickSecondsUntilNextTry(0)
  })

  const latestOnTime = useRef(onTime)

  useEffect(function keepLatestFunction() {
    latestOnTime.current = onTime
  })

  useEffect(
    function waitOneSecond() {
      if (isOn == false || isTrying) {
        return undefined
      }

      const timer = setTimeout(function passOneSecond() {
        if (secondsLeft > 1) {
          setSecondsLeft(secondsLeft - 1)

          return
        }

        const nextFailedTries = failedTries + 1

        setFailedTries(nextFailedTries)
        setSecondsLeft(pickSecondsUntilNextTry(nextFailedTries))
        latestOnTime.current()
      }, MILLISECONDS_IN_SECOND)

      return function stopWaiting() {
        clearTimeout(timer)
      }
    },
    [failedTries, isOn, isTrying, secondsLeft],
  )

  return secondsLeft
}
