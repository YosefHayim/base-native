import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, type LayoutChangeEvent } from 'react-native'

import {
  type EndlessMoveProps,
  listMoveMoments,
  type MoveStop,
  namesTransform,
  readRoundMilliseconds,
} from './endless-move-stops'
import { canUseNativeDriver } from './native-driver'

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
  const [width, setWidth] = useState(0)
  const [clock] = useState(function createClock() {
    return new Animated.Value(0)
  })

  useEffect(
    function goRound() {
      if (stops.length == 1) {
        passedShare.current = 0
        return
      }

      if (isPaused) {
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
    [clock, isPaused, stops],
  )

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  const movesByItsWidth = stops[0]?.translateXPercent != null

  return (
    <Animated.View
      {...(movesByItsWidth && { onLayout: rememberWidth })}
      style={[style, describeMovingLook({ clock, stops, width })]}
    >
      {children}
    </Animated.View>
  )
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

  function followText(writeText: (stop: Required<MoveStop>) => string) {
    return clock.interpolate({
      inputRange,
      outputRange: moments.map(function writeMoment({ look }) {
        return writeText(look)
      }),
    })
  }

  const transform = [
    {
      // In points, because a phone can't move something by a share of its width.
      translateX: followNumber(function readShift(look) {
        return look.translateX + (look.translateXPercent / 100) * width
      }),
    },
    {
      rotate: followText(function writeTurn({ rotateDegrees }) {
        return `${rotateDegrees.toFixed(3)}deg`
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

  const [firstStop = {}] = stops

  return {
    ...(firstStop.opacity != null && { opacity }),
    ...(namesTransform(firstStop) && { transform }),
  }
}
