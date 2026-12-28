import { useEffect, useEffectEvent, useReducer } from 'react'

import type { SignName } from '../list/signs'
import type { LoadingWay } from './loading-ways'
import {
  followPageLoad,
  QUIET_TIME,
  READABLE_TIME,
  startPageLoad,
} from './page-load'
import { type LoadingSpeed, loadPage } from './slow-pages'

// How long a component takes to stand in its place, in each way.
const arrivalTimes: Record<LoadingWay, number> = {
  sign: 620,
  skeleton: 280,
  parts: 620,
}

interface PageLoadSettings {
  firstName: SignName
  speed: LoadingSpeed
  way: LoadingWay
}

export function usePageLoad({ firstName, speed, way }: PageLoadSettings) {
  const [load, tell] = useReducer(followPageLoad, firstName, startPageLoad)
  const { visit, moment } = load

  const loadAskedPage = useEffectEvent(async function loadAskedPage() {
    const name = load.askedName

    try {
      const Piece = await loadPage(name, speed)

      tell({ kind: 'arrived', page: { name, Piece, visit } })
    } catch (error) {
      console.warn({ error })
      tell({ kind: 'failed', visit })
    }
  })

  useEffect(
    function waitForPage() {
      loadAskedPage()

      const quietTimer = setTimeout(function endQuietTime() {
        tell({ kind: 'quiet-time-over', visit })
      }, QUIET_TIME)

      const readableTimer = setTimeout(function endReadableTime() {
        tell({ kind: 'readable-time-over', visit })
      }, QUIET_TIME + READABLE_TIME)

      return function stopTimers() {
        clearTimeout(quietTimer)
        clearTimeout(readableTimer)
      }
    },
    [visit],
  )

  useEffect(
    function endArrival() {
      if (moment != 'arriving') {
        return
      }

      const timer = setTimeout(function standStill() {
        tell({ kind: 'took-its-place', visit })
      }, arrivalTimes[way])

      return function stopTimer() {
        clearTimeout(timer)
      }
    },
    [moment, visit, way],
  )

  function askForPage(name: SignName) {
    tell({ kind: 'asked', name })
  }

  return { load, askForPage }
}
