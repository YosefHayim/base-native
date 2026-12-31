import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, type LayoutChangeEvent } from 'react-native'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import {
  completeStop,
  type EndlessMoveProps,
  listMoveMoments,
  type MoveStop,
  namesOpacity,
  namesTransform,
  readRoundMilliseconds,
} from './endless-move-stops'

interface MovingLook {
  clock: Animated.Value
  stops: readonly MoveStop[]
  width: number
}

// Goes round and round without waking JavaScript. The clock runs evenly, and
// the curves are in the moments it passes, so a phone repeats the round alone.
export function EndlessMove({
  children,
  stops,
  isPaused = false,
  style,
}: EndlessMoveProps) {
  const passedShare = useRef(0)
  const [width, setWidth] = useState<number | null>(null)
  const clock = useAnimatedValue(0)

  const movesByItsWidth = stops.some(function namesItsWidth(stop) {
    return stop.translateXPercent != null
  })
  const isWaitingForWidth = movesByItsWidth && width == null

  useEffect(
    function goRound() {
      if (stops.length == 1) {
        passedShare.current = 0
        return
      }

      if (isPaused || isWaitingForWidth) {
        return
      }

      function planRound(startShare: number) {
        return Animated.timing(clock, {
          toValue: 1,
          duration: readRoundMilliseconds(stops) * (1 - startShare),
          easing: Easing.linear,
          isInteraction: false,
          useNativeDriver: canUseNativeDriver(),
        })
      }

      clock.setValue(passedShare.current)

      planRound(passedShare.current).start(function repeatRound({ finished }) {
        if (finished) {
          clock.setValue(0)
          Animated.loop(planRound(0)).start()
        }
      })

      return function stopHere() {
        clock.stopAnimation(function rememberShare(share) {
          passedShare.current = share
        })
      }
    },
    [clock, isPaused, isWaitingForWidth, stops],
  )

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  function describeLook() {
    if (isWaitingForWidth) {
      return describeFirstLook(stops)
    }

    return describeMovingLook({ clock, stops, width: width ?? 0 })
  }

  return (
    <Animated.View
      {...(movesByItsWidth && { onLayout: rememberWidth })}
      style={[style, describeLook()]}
    >
      {children}
    </Animated.View>
  )
}

// Stands still where the round begins, so nothing jumps when it starts.
function describeFirstLook(stops: readonly MoveStop[]) {
  const [firstStop = {}] = stops
  const { opacity, translateX, translateXPercent, rotateDegrees, scale } =
    completeStop(firstStop)

  const percent: `${number}%` = `${translateXPercent}%`
  const transform = [
    { translateX },
    { translateX: percent },
    { rotate: `${rotateDegrees}deg` },
    { scale },
  ]

  return { ...(stops.some(namesOpacity) && { opacity }), transform }
}

function describeMovingLook({ clock, stops, width }: MovingLook) {
  const moments = listMoveMoments(stops)
  const inputRange = moments.map(function readShare({ share }) {
    return share
  })

  function followNumber(readNumber: (stop: Required<MoveStop>) => number) {
    return clock.interpolate({
      inputRange,
      outputRange: moments.map(function readMoment({ look }) {
        return readNumber(look)
      }),
    })
  }

  const transform = [
    {
      // In points. A share of the width closes the whole app on a phone, where
      // every place of a movement that runs outside JavaScript is a number.
      translateX: followNumber(function readShift(look) {
        return look.translateX + (look.translateXPercent / 100) * width
      }),
    },
    {
      rotate: clock.interpolate({
        inputRange,
        outputRange: moments.map(function writeTurn({ look }) {
          return `${look.rotateDegrees.toFixed(3)}deg`
        }),
      }),
    },
    {
      scale: followNumber(function readScale({ scale }) {
        return scale
      }),
    },
  ]

  const opacity = followNumber(function readOpacity({ opacity }) {
    return opacity
  })

  return {
    ...(stops.some(namesOpacity) && { opacity }),
    ...(stops.some(namesTransform) && { transform }),
  }
}
