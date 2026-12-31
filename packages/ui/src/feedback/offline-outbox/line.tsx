import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'
import {
  BEAD_SIZE,
  type OutboxItem,
  type OutboxState,
  placeBead,
  readShownState,
} from './state'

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
  const styles = useStyles(createStyles)
  const [lineWidth, setLineWidth] = useState(0)
  const closing = useMovingValue(Number(online), canUseNativeDriver())

  function measureLine(event: LayoutChangeEvent) {
    setLineWidth(event.nativeEvent.layout.width)
  }

  return (
    <View aria-hidden onLayout={measureLine} style={styles.line}>
      <View style={[styles.wire, styles.wireBefore]} />
      <View style={[styles.wire, styles.wireAfter]} />
      <View style={[styles.post, styles.postStart]} />
      <View style={[styles.post, styles.postEnd]} />
      <Animated.View
        style={[styles.bridge, { transform: [{ scaleX: closing }] }]}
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
  const styles = useStyles(createStyles)
  // Moved by `start`, not a transform, so right-to-left mirrors it by itself.
  const travel = useMovingValue(offset, false)
  const travelledPlace = { start: travel }

  return (
    <Animated.View style={[styles.beadPlace, travelledPlace]}>
      <BeadFace state={state} />
    </Animated.View>
  )
}

const PULSE_MILLISECONDS = 500

function SendingDot() {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()

  if (isMotionReduced) {
    return <View style={styles.core} />
  }

  return <EndlessMove stops={pulse} style={styles.core} />
}

const pulse: MoveStop[] = [
  { scale: 1 },
  { scale: 0.5, milliseconds: PULSE_MILLISECONDS, curve: 'easeInOut' },
  { scale: 1, milliseconds: PULSE_MILLISECONDS, curve: 'easeInOut' },
]

export function BeadFace({ state }: { state: OutboxState }) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  const stateLooks = {
    waiting: styles.waiting,
    sending: styles.sending,
    sent: styles.sent,
    failed: styles.failed,
  }

  return (
    <View style={[styles.bead, stateLooks[state]]}>
      {state == 'sending' && <SendingDot />}

      {state == 'sent' && (
        <Svg height={10} viewBox="0 0 10 10" width={10}>
          <Path
            d="M2 5.2 L4.2 7.4 L8.2 2.8"
            fill="none"
            stroke={design.primaryForeground}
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
            stroke={design.destructiveForeground}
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
  const timeScale = useTimeScale()
  const movingValue = useAnimatedValue(target)

  useEffect(
    function moveToTarget() {
      const moving = Animated.timing(movingValue, {
        toValue: target,
        duration: TRAVEL_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver,
      })

      moving.start()
    },
    [target, movingValue, useNativeDriver, timeScale],
  )

  return movingValue
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      height: 24,
      justifyContent: 'center',
    },
    wire: {
      position: 'absolute',
      top: 11,
      height: 2,
      borderRadius: 1,
      backgroundColor: design.switchTrack,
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
      backgroundColor: design.switchTrack,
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
      backgroundColor: design.switchTrack,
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
      backgroundColor: design.card,
      borderColor: design.mutedForeground,
    },
    sending: {
      backgroundColor: design.card,
      borderColor: design.primary,
    },
    sent: {
      backgroundColor: design.primary,
      borderColor: design.primary,
    },
    failed: {
      backgroundColor: design.destructive,
      borderColor: design.destructive,
    },
    core: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
