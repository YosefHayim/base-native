import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { canUseNativeDriver } from './native-driver'
import {
  BEAD_SIZE,
  type OutboxItem,
  type OutboxState,
  placeBead,
  readShownState,
} from './offline-outbox-state'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface OutboxLineProps {
  items: OutboxItem[]
  online: boolean
}

interface BeadProps {
  state: OutboxState
  offset: number
}

// The wire with its gap. It is a picture only: the words beside it say it all.
export function OutboxLine({ items, online }: OutboxLineProps) {
  const looks = useLooks(describeLooks)
  const [lineWidth, setLineWidth] = useState(0)
  const closing = useMovingValue(Number(online), canUseNativeDriver())

  function measureLine(event: LayoutChangeEvent) {
    setLineWidth(event.nativeEvent.layout.width)
  }

  return (
    <View aria-hidden onLayout={measureLine} style={looks.line}>
      <View style={[looks.wire, looks.wireBefore]} />
      <View style={[looks.wire, looks.wireAfter]} />
      <View style={[looks.post, looks.postStart]} />
      <View style={[looks.post, looks.postEnd]} />
      <Animated.View
        style={[looks.bridge, { transform: [{ scaleX: closing }] }]}
      />

      {lineWidth > 0 &&
        items.map(function drawBead(item, position) {
          const state = readShownState(item, online)
          const offset = placeBead({
            state,
            position,
            count: items.length,
            lineWidth,
          })

          return <Bead key={item.id} offset={offset} state={state} />
        })}
    </View>
  )
}

export function Bead({ state, offset }: BeadProps) {
  const looks = useLooks(describeLooks)
  // Moved by `start`, not a transform, so right-to-left mirrors it by itself.
  const travel = useMovingValue(offset, false)
  const travelledPlace = { start: travel }

  return (
    <Animated.View style={[looks.beadPlace, travelledPlace]}>
      <BeadFace state={state} />
    </Animated.View>
  )
}

const PULSE_MILLISECONDS = 500

function SendingDot() {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [size] = useState(function createSize() {
    return new Animated.Value(1)
  })

  useEffect(
    function pulseDot() {
      if (isMotionReduced) {
        size.setValue(1)
        return
      }

      const shrink = Animated.timing(size, {
        toValue: 0.5,
        duration: PULSE_MILLISECONDS,
        useNativeDriver: canUseNativeDriver(),
      })
      const grow = Animated.timing(size, {
        toValue: 1,
        duration: PULSE_MILLISECONDS,
        useNativeDriver: canUseNativeDriver(),
      })
      const shrinkAndGrow = Animated.sequence([shrink, grow])
      const pulsing = Animated.loop(shrinkAndGrow)

      pulsing.start()

      return function stopPulsing() {
        pulsing.stop()
      }
    },
    [isMotionReduced, size],
  )

  const pulsingSize = { transform: [{ scale: size }] }

  return <Animated.View style={[looks.core, pulsingSize]} />
}

export function BeadFace({ state }: { state: OutboxState }) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  const stateLooks = {
    waiting: looks.waiting,
    sending: looks.sending,
    sent: looks.sent,
    failed: looks.failed,
  }

  return (
    <View style={[looks.bead, stateLooks[state]]}>
      {state == 'sending' && <SendingDot />}

      {state == 'sent' && (
        <Svg height={10} viewBox="0 0 10 10" width={10}>
          <Path
            d="M2 5.2 L4.2 7.4 L8.2 2.8"
            fill="none"
            stroke={theme.primaryForeground}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
          />
        </Svg>
      )}

      {state == 'failed' && (
        <Svg height={10} viewBox="0 0 10 10" width={10}>
          <Path
            d="M5 2 L5 5.6 M5 8 L5 8.1"
            stroke={theme.destructiveForeground}
            strokeLinecap="round"
            strokeWidth={1.8}
          />
        </Svg>
      )}
    </View>
  )
}

const TRAVEL_MILLISECONDS = 620

function useMovingValue(target: number, useNativeDriver: boolean) {
  const isMotionReduced = useReducedMotion()
  const [movingValue] = useState(function createMovingValue() {
    return new Animated.Value(target)
  })

  useEffect(
    function moveToTarget() {
      const moving = Animated.timing(movingValue, {
        toValue: target,
        duration: pickMotionMilliseconds(isMotionReduced, TRAVEL_MILLISECONDS),
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver,
      })

      moving.start()
    },
    [target, isMotionReduced, movingValue, useNativeDriver],
  )

  return movingValue
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    line: {
      height: 24,
      justifyContent: 'center',
    },
    wire: {
      position: 'absolute',
      top: 11,
      height: 2,
      borderRadius: 1,
      backgroundColor: theme.switchTrack,
    },
    wireBefore: {
      start: -6,
      end: '50%',
      marginEnd: 11,
    },
    wireAfter: {
      start: '50%',
      end: -6,
      marginStart: 11,
    },
    // Where the changes leave from and where they arrive.
    post: {
      position: 'absolute',
      top: 2,
      width: 2,
      height: 20,
      borderRadius: 1,
      backgroundColor: theme.switchTrack,
    },
    postStart: {
      start: -6,
    },
    postEnd: {
      end: -6,
    },
    bridge: {
      position: 'absolute',
      top: 11,
      start: '50%',
      marginStart: -12,
      width: 24,
      height: 2,
      backgroundColor: theme.switchTrack,
    },
    beadPlace: {
      position: 'absolute',
      start: 0,
      top: 4,
    },
    bead: {
      width: BEAD_SIZE,
      height: BEAD_SIZE,
      borderRadius: BEAD_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.18)',
    },
    waiting: {
      backgroundColor: theme.card,
      borderColor: theme.mutedForeground,
    },
    sending: {
      backgroundColor: theme.card,
      borderColor: theme.primary,
    },
    sent: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    failed: {
      backgroundColor: theme.destructive,
      borderColor: theme.destructive,
    },
    core: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
