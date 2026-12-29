import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { neverScrolls } from '../device/web-touches'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { keepShare, readScrubShare, writeClock } from './video-feed-rules'

interface FilmLineProps {
  // From 0 to 1.
  progress: number
  seconds: number | undefined
  width: number
  isRightToLeft: boolean
  isScrubbing: boolean
  label: string
  onScrubbingChange: (isScrubbing: boolean) => void
  onSeek: ((share: number) => void) | undefined
}

// The thin line at the bottom. Under a finger it grows and tells the time.
export function FilmLine({
  progress,
  seconds,
  width,
  isRightToLeft,
  isScrubbing,
  label,
  onScrubbingChange,
  onSeek,
}: FilmLineProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [scrubShare, setScrubShare] = useState(progress)
  const scrubStart = useRef({ pageX: 0, share: 0 })
  const lastProgress = useRef(progress)
  const [filled] = useState(function createFilled() {
    return new Animated.Value(progress)
  })
  const [growth] = useState(function createGrowth() {
    return new Animated.Value(0)
  })

  let shownShare = progress

  if (isScrubbing) {
    shownShare = scrubShare
  }

  useEffect(
    function followFilm() {
      const step = shownShare - lastProgress.current

      lastProgress.current = shownShare

      // The film tells its place a few times a second. Between two of them the
      // line glides; a jump is a jump.
      const isJump = isScrubbing || step <= 0 || step > LARGEST_GLIDE

      if (isMotionReduced || isJump) {
        filled.setValue(shownShare)
        return
      }

      Animated.timing(filled, {
        toValue: shownShare,
        duration: GLIDE_MILLISECONDS,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [filled, isMotionReduced, isScrubbing, shownShare],
  )

  useEffect(
    function growUnderFinger() {
      if (isMotionReduced) {
        growth.setValue(Number(isScrubbing))
        return
      }

      Animated.spring(growth, {
        toValue: Number(isScrubbing),
        bounciness: 0,
        speed: 22,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [growth, isMotionReduced, isScrubbing],
  )

  function startScrub(event: GestureResponderEvent) {
    scrubStart.current = { pageX: event.nativeEvent.pageX, share: progress }
    setScrubShare(progress)
    onScrubbingChange(true)

    // Tells Android that the feed may not take the finger.
    return true
  }

  function scrub(event: GestureResponderEvent) {
    const nextShare = readScrubShare({
      startShare: scrubStart.current.share,
      movedAcross: event.nativeEvent.pageX - scrubStart.current.pageX,
      width,
      isRightToLeft,
    })

    setScrubShare(nextShare)
    onSeek?.(nextShare)
  }

  function endScrub() {
    onScrubbingChange(false)
  }

  function step(direction: 1 | -1) {
    onSeek?.(keepShare(progress + direction * KEY_STEP))
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key != 'ArrowLeft' && key != 'ArrowRight') {
      return
    }

    event.preventDefault()

    if ((key == 'ArrowRight') == isRightToLeft) {
      step(-1)
      return
    }

    step(1)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'increment') {
      step(1)
      return
    }

    step(-1)
  }

  function writePlace() {
    if (seconds == null) {
      return `${Math.round(shownShare * 100)}%`
    }

    return `${writeClock(shownShare * seconds)} / ${writeClock(seconds)}`
  }

  let hiddenShift = -width

  if (isRightToLeft) {
    hiddenShift = width
  }

  const line = (
    <Animated.View
      style={[
        looks.line,
        {
          transform: [
            {
              scaleY: growth.interpolate({
                inputRange: [0, 1],
                outputRange: [THIN_LINE / THICK_LINE, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Animated.View
        style={[
          looks.filled,
          {
            transform: [
              {
                translateX: filled.interpolate({
                  inputRange: [0, 1],
                  outputRange: [hiddenShift, 0],
                }),
              },
            ],
          },
        ]}
      />
    </Animated.View>
  )

  if (onSeek == null) {
    return (
      <View aria-hidden={true} style={[looks.touch, looks.quiet]}>
        {line}
      </View>
    )
  }

  return (
    <>
      <Animated.View
        aria-hidden={true}
        style={[looks.clock, { opacity: growth }]}
      >
        <Text style={looks.clockWords}>{writePlace()}</Text>
      </Animated.View>

      <View
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityValue={{
          min: 0,
          max: 100,
          now: Math.round(shownShare * 100),
          text: writePlace(),
        }}
        accessible={true}
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onResponderGrant={startScrub}
        onResponderMove={scrub}
        onResponderRelease={endScrub}
        onResponderTerminate={endScrub}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={takeTouch}
        style={looks.touch}
        tabIndex={0}
      >
        {line}
      </View>
    </>
  )
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

const THIN_LINE = 2.5
const THICK_LINE = 10
const LARGEST_GLIDE = 0.12
const GLIDE_MILLISECONDS = 260
const KEY_STEP = 0.05

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    touch: {
      outlineColor: design.viewerInk,
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: 28,
      justifyContent: 'flex-end',
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
      ...drawInsideRing(design.radiusMedium),
    },
    quiet: {
      pointerEvents: 'none',
    },
    line: {
      height: THICK_LINE,
      overflow: 'hidden',
      backgroundColor: LINE_SHADE,
      transformOrigin: 'bottom',
      pointerEvents: 'none',
    },
    filled: {
      height: '100%',
      width: '100%',
      backgroundColor: design.viewerInk,
    },
    clock: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 44,
      alignItems: 'center',
      pointerEvents: 'none',
    },
    clockWords: {
      color: design.viewerInk,
      fontSize: 26,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
    },
  })

  return looks
}

// Seen on every film.
const LINE_SHADE = 'rgba(255, 255, 255, 0.32)'

prepareLooks(describeLooks)
