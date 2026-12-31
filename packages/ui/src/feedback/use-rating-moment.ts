import { useCallback, useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import {
  addGoodMoment,
  type RatingHistory,
  type RatingRules,
  readRatingAnswer,
  rememberAsk,
} from './rate-app/rules'

interface RatingMomentSettings {
  // Null while your app still reads it. Nobody is asked until then.
  history: RatingHistory | null
  onHistoryChange: (history: RatingHistory) => void
  // Such as 2.4.0. Nobody is asked twice in one version.
  appVersion: string
  // Call the store's own window here, and show nothing of your own before it.
  onAsk: () => void
  rules?: Partial<RatingRules>
}

// The pause of Apple's own sample. It starts again with every finished task, so
// somebody who goes on working isn't interrupted.
const QUIET_MILLISECONDS = 2000

// Counts the good moments and asks the store when the time is right. Call
// countGoodMoment after somebody finished something, never from a button that
// says "Rate us": the store may show nothing, and the button would look broken.
//
// The pause ends without asking when this component leaves the screen. So use it
// where people stay for a moment. A screen below another one is still there: call
// stopWaiting when yours is no longer in front.
export function useRatingMoment(settings: RatingMomentSettings) {
  const latestSettings = useRef(settings)
  const latestHistory = useRef(settings.history)
  const quietTime = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(function followSettings() {
    latestSettings.current = settings
  })

  useEffect(
    function followHistory() {
      latestHistory.current = settings.history
    },
    [settings.history],
  )

  const stopWaiting = useCallback(function stopWaiting() {
    if (quietTime.current != null) {
      clearTimeout(quietTime.current)
    }

    quietTime.current = null
  }, [])

  useEffect(
    function stopWhenTheScreenCloses() {
      return stopWaiting
    },
    [stopWaiting],
  )

  function changeHistory(nextHistory: RatingHistory) {
    latestHistory.current = nextHistory
    latestSettings.current.onHistoryChange(nextHistory)
  }

  function askStore() {
    quietTime.current = null

    if (latestHistory.current == null || AppState.currentState != 'active') {
      return
    }

    const { appVersion, rules, onAsk } = latestSettings.current
    const now = new Date()
    const answer = readRatingAnswer({
      history: latestHistory.current,
      now,
      appVersion,
      rules,
    })

    // They may have opened the store on their own meanwhile.
    if (answer != 'ask') {
      return
    }

    // Remembered first, so a window that fails is never asked for in a loop.
    changeHistory(rememberAsk(latestHistory.current, now, appVersion))
    onAsk()
  }

  function countGoodMoment() {
    if (latestHistory.current == null) {
      return
    }

    const nextHistory = addGoodMoment(latestHistory.current)

    changeHistory(nextHistory)

    const answer = readRatingAnswer({
      history: nextHistory,
      now: new Date(),
      appVersion: settings.appVersion,
      rules: settings.rules,
    })

    stopWaiting()

    if (answer == 'ask') {
      quietTime.current = setTimeout(askStore, QUIET_MILLISECONDS)
    }
  }

  return { countGoodMoment, stopWaiting }
}
