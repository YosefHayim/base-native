import { useState } from 'react'
import type { CallKind } from 'touchmade/incoming-call-screen'

import { NOA } from './messages-data'
import { rememberPressed } from './screen-focus'
import { createMotion, type ScreenMotion } from './screen-movements'

type CallMoment = 'ringing' | 'talking'

interface Call {
  moment: CallMoment
  personId: string
  kind: CallKind
  isAnswered: boolean
  isSmall: boolean
  isLeaving: boolean
  motion: ScreenMotion
  focusPressed: () => void
}

interface NewCall {
  moment: CallMoment
  personId: string
  kind: CallKind
}

// The one call that lies over the whole app, so it goes on while people read
// their messages below it.
export function useCall(firstMoment: CallMoment | null, firstKind: CallKind) {
  const [call, setCall] = useState<Call | null>(function startFirstCall() {
    if (firstMoment == null) {
      return null
    }

    return {
      moment: firstMoment,
      personId: NOA,
      kind: firstKind,
      isAnswered: false,
      isSmall: false,
      isLeaving: false,
      motion: createMotion(true),
      focusPressed() {},
    }
  })

  function change(changes: Partial<Call>) {
    setCall(function changeCall(current) {
      if (current == null) {
        return null
      }

      return { ...current, ...changes }
    })
  }

  const isCovering = call != null && call.isSmall == false
  let shownMoment = call?.moment ?? null

  if (call?.isLeaving == true) {
    shownMoment = null
  }

  return {
    call,
    isCovering: isCovering && call.isLeaving == false,
    isAtStart: shownMoment == firstMoment,

    // Somebody who is talking can't start or get a second call.
    start(newCall: NewCall) {
      const nextCall = {
        ...newCall,
        isAnswered: false,
        isSmall: false,
        isLeaving: false,
        motion: createMotion(false),
        focusPressed: rememberPressed(),
      }

      setCall(function startCall(current) {
        return current ?? nextCall
      })
    },

    accept(kind: CallKind) {
      change({ moment: 'talking', kind, isAnswered: true })
    },

    callBack() {
      change({ moment: 'talking', isAnswered: false })
    },

    makeSmall(isSmall: boolean) {
      change({ isSmall })
    },

    leave() {
      change({ isLeaving: true })
    },

    forget() {
      setCall(null)
    },
  }
}
