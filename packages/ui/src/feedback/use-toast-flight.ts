import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { Animated, Easing } from 'react-native'
import type { PressedButton } from '../buttons/pressed-button'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import {
  type FlightFrame,
  type FlightPlan,
  type FlightRoute,
  MEET_MILLISECONDS,
  OPEN_MILLISECONDS,
  planToastArrival,
  planToastReturn,
  RETURN_MILLISECONDS,
} from './toast/flight-plan'

type FlightWay = 'out' | 'in'

interface FlightEnds {
  button: PressedButton | null
  // The drop meets the pile at its place.
  onMeet: () => void
  // It is back in its button.
  onReturned: () => void
}

interface Flight {
  way: FlightWay
  plan: FlightPlan
  progress: Animated.Value
}

// Moves a toast out of its button and back into it. Both ways answer whether
// there is a way at all.
export function useToastFlight({ button, onMeet, onReturned }: FlightEnds) {
  const timeScale = useTimeScale()
  const [flight, setFlight] = useState<Flight | null>(null)
  const [isDrop, setIsDrop] = useState(false)

  function start(way: FlightWay, plan: FlightPlan | null): boolean {
    if (plan == null) {
      return false
    }

    setFlight({ way, plan, progress: new Animated.Value(0) })
    setIsDrop(way == 'out')

    return true
  }

  const playFlight = useEffectEvent(function playFlight({
    way,
    plan,
    progress,
  }: Flight) {
    function wait(milliseconds: number, run: () => void) {
      setTimeout(run, milliseconds * timeScale)
    }

    if (way == 'out') {
      button?.onDrop?.('out')
      wait(MEET_MILLISECONDS, onMeet)
      wait(OPEN_MILLISECONDS, function openToast() {
        setIsDrop(false)
      })
    }

    if (way == 'in') {
      wait(DROP_AGAIN_MILLISECONDS, function becomeDrop() {
        setIsDrop(true)
      })
      wait(RETURN_MILLISECONDS, function arriveInButton() {
        button?.onDrop?.('in')
      })
    }

    Animated.timing(progress, {
      toValue: plan.milliseconds,
      duration: plan.milliseconds * timeScale,
      easing: Easing.linear,
      useNativeDriver: canUseNativeDriver(),
    }).start(function finishFlight({ finished }) {
      if (finished == false) {
        return
      }

      if (way == 'in') {
        onReturned()
        return
      }

      setFlight(null)
    })
  })

  useEffect(
    function playWhenDrawn() {
      if (flight == null) {
        return
      }

      playFlight(flight)

      return function stopFlight() {
        flight.progress.stopAnimation()
      }
    },
    [flight],
  )

  const moves = useMemo(
    function followFlight() {
      if (flight == null) {
        return null
      }

      return describeMoves(flight)
    },
    [flight],
  )

  return {
    flight,
    // While it is a drop, nothing of it is drawn over its button.
    isDrop,
    moves,
    flyOut(route: FlightRoute) {
      return start('out', planToastArrival(route))
    },
    flyBack(route: FlightRoute) {
      return start('in', planToastReturn(route))
    },
  }
}

// On its way back the toast has gathered itself by then.
const DROP_AGAIN_MILLISECONDS = 110
const SIGN_WIDTH = 20
const DEGREES_PER_POINT = 2.2

// What the words and the sign do meanwhile.
function describeMoves({ plan, progress }: Flight) {
  const milliseconds = plan.frames.map(function readTime(frame) {
    return frame.milliseconds
  })

  function follow(readNumber: (frame: FlightFrame) => number) {
    return progress.interpolate({
      inputRange: milliseconds,
      outputRange: plan.frames.map(readNumber),
    })
  }

  const words = follow(function readWords(frame) {
    return frame.words
  })

  return {
    shadow: {
      opacity: follow(function readShadow(frame) {
        return frame.shadow
      }),
    },
    words: {
      opacity: words,
      transform: [
        {
          translateX: follow(function readSway(frame) {
            return frame.sway
          }),
        },
      ],
    },
    signTurn: {
      transform: [
        {
          rotate: progress.interpolate({
            inputRange: milliseconds,
            outputRange: plan.frames.map(function readTurn(frame) {
              const degrees = frame.sway * DEGREES_PER_POINT

              return `${degrees.toFixed(2)}deg`
            }),
          }),
        },
      ],
    },
    // A window that opens from the left, with the sign standing still in it.
    signWindow: {
      transform: [
        {
          translateX: follow(function readWindow(frame) {
            return (frame.sign - 1) * SIGN_WIDTH
          }),
        },
      ],
    },
    signInWindow: {
      transform: [
        {
          translateX: follow(function readSign(frame) {
            return (1 - frame.sign) * SIGN_WIDTH
          }),
        },
      ],
    },
  }
}

export type FlightMoves = ReturnType<typeof describeMoves>
