import { useEffect, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet } from 'react-native'
import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { mixInk, StampInk } from './passport-stamps-ink'
import {
  describeStamp,
  type PassportStamp,
  pickInk,
  pickShape,
  readStampLie,
} from './passport-stamps-rules'
import { StampTool } from './passport-stamps-tool'

interface StampMarkProps {
  stamp: PassportStamp
  // Its place on the page, from 0 to 5.
  seat: number
  // While it is new: how long it waits before it comes down.
  landsAfter: number | undefined
  isChosen: boolean
  isFaded: boolean
  disabled: boolean
  onPress: (stamp: PassportStamp) => void
  onTouchPaper: () => void
  onLandingEnd: (stampId: string) => void
}

const COME_DOWN_MILLISECONDS = 430
const REST_MILLISECONDS = 110
const GO_UP_MILLISECONDS = 520
const FADE_IN_MILLISECONDS = 260

const HIGH_ABOVE = 0
const ON_PAPER = 1
const GONE = 2

export function StampMark({
  stamp,
  seat,
  landsAfter,
  isChosen,
  isFaded,
  disabled,
  onPress,
  onTouchPaper,
  onLandingEnd,
}: StampMarkProps) {
  const [way] = useState(function startAbovePaper() {
    if (landsAfter == null) {
      return new Animated.Value(GONE)
    }

    return new Animated.Value(HIGH_ABOVE)
  })
  const [attention] = useState(function startEven() {
    return new Animated.Value(1)
  })
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()

  const isLanding = landsAfter != null
  const { id } = stamp

  useEffect(
    function land() {
      // Also when its landing was cut short, because somebody turned the page.
      if (landsAfter == null) {
        way.setValue(GONE)

        return
      }

      if (isMotionReduced) {
        const appearing = Animated.timing(way, {
          toValue: GONE,
          duration: FADE_IN_MILLISECONDS,
          useNativeDriver: canUseNativeDriver(),
        })

        appearing.start(function endLanding({ finished }) {
          if (finished) {
            onLandingEnd(id)
          }
        })

        return function stopAppearing() {
          appearing.stop()
        }
      }

      const comingDown = Animated.timing(way, {
        toValue: ON_PAPER,
        delay: landsAfter * timeScale,
        duration: COME_DOWN_MILLISECONDS * timeScale,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })
      const goingUp = Animated.timing(way, {
        toValue: GONE,
        delay: REST_MILLISECONDS * timeScale,
        duration: GO_UP_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      comingDown.start(function press({ finished }) {
        if (finished == false) {
          return
        }

        onTouchPaper()

        goingUp.start(function endLanding({ finished: isUp }) {
          if (isUp) {
            onLandingEnd(id)
          }
        })
      })

      return function stopLanding() {
        comingDown.stop()
        goingUp.stop()
      }
    },
    [
      id,
      isMotionReduced,
      landsAfter,
      onLandingEnd,
      onTouchPaper,
      timeScale,
      way,
    ],
  )

  useEffect(
    function giveWayToChosenStamp() {
      const fading = Animated.timing(attention, {
        toValue: pickAttention(isFaded),
        duration: 180,
        useNativeDriver: canUseNativeDriver(),
      })

      fading.start()

      return function stopFading() {
        fading.stop()
      }
    },
    [attention, isFaded],
  )

  function choose() {
    onPress(stamp)
  }

  const { turn, shiftAcross, shiftDown } = readStampLie(id)
  const column = seat % 2
  const row = Math.floor(seat / 2)

  const place = {
    top: `${7 + row * 29.3 + column * 3 + shiftDown * 0.3}%`,
    start: `${5.5 + column * 46.5 + shiftAcross * 0.43}%`,
  } as const

  // Under the rubber the ink isn't seen, so it can be there at once.
  let inkOnPaper = way.interpolate({
    inputRange: [0, 0.97, 0.98, 2],
    outputRange: [0, 0, 1, 1],
  })

  if (isMotionReduced) {
    inkOnPaper = way.interpolate({ inputRange: [0, 2], outputRange: [0, 1] })
  }

  return (
    <Animated.View
      style={[
        styles.seat,
        place,
        isLanding && styles.landing,
        { opacity: attention },
      ]}
    >
      <Animated.View
        style={[
          styles.ink,
          { opacity: inkOnPaper, transform: [{ rotate: `${turn}deg` }] },
        ]}
      >
        <Pressable
          accessibilityLabel={describeStamp(stamp)}
          accessibilityRole="button"
          aria-expanded={isChosen}
          disabled={disabled}
          onPress={choose}
          style={styles.pressArea}
        >
          <StampInk stamp={stamp} />
        </Pressable>
      </Animated.View>

      {isLanding && isMotionReduced == false && (
        <StampTool
          ink={mixInk(pickInk(stamp), design)}
          shape={pickShape(stamp)}
          turn={turn}
          way={way}
        />
      )}
    </Animated.View>
  )
}

function pickAttention(isFaded: boolean): number {
  if (isFaded) {
    return 0.28
  }

  return 1
}

const styles = StyleSheet.create({
  seat: {
    position: 'absolute',
    width: '43%',
    aspectRatio: 1,
  },
  landing: {
    zIndex: 2,
  },
  ink: {
    width: '100%',
    height: '100%',
  },
  pressArea: {
    width: '100%',
    height: '100%',
  },
})
