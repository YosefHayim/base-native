import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { PlusMark } from '../icons/marks'
import {
  ROW_HEIGHT,
  ROW_PADDING,
  type RowPlace,
  SLOT_SIZE,
} from './reaction-picker-rules'

export interface ReactionChoice {
  emoji: string
  label: string
}

interface ReactionRowProps {
  place: RowPlace
  // Where it stands on the screen, counted the way the phone counts.
  left: number
  choices: readonly ReactionChoice[]
  highlightedSlot: number | null
  mineEmoji: string | undefined
  label: string
  moreLabel: string
  // A keyboard starts on the first reaction. A finger that holds needs no ring.
  takesFocus: boolean
  onHighlight: (slot: number | null) => void
  onPick: (slot: number) => void
}

export function ReactionRow({
  place,
  left,
  choices,
  highlightedSlot,
  mineEmoji,
  label,
  moreLabel,
  takesFocus,
  onHighlight,
  onPick,
}: ReactionRowProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const direction = useDirection()
  const appearing = useSpring({ toValue: 1, startValue: 0 })
  let startShift = 14

  if (place.isBelow) {
    startShift = -14
  }

  const translateY = appearing.interpolate({
    inputRange: [0, 1],
    outputRange: [startShift, 0],
  })
  const scale = appearing.interpolate({
    inputRange: [0, 1],
    outputRange: [0.7, 1],
  })

  // A window on the web gives focus to its first button, with a ring around it.
  // While a finger slides, an unseen place before that button takes it instead.
  const [focusUnseenPlace] = useState(function createUnseenFocus() {
    return function focusAppearedPlace(place: ViewInstance | null) {
      if (takesFocus == false) {
        place?.focus()
      }
    }
  })

  const slotProps = { highlightedSlot, takesFocus, onHighlight, onPick }

  return (
    <Animated.View
      accessibilityLabel={label}
      // The window lies outside the page's DirectionProvider.
      dir={direction}
      role="toolbar"
      style={[
        looks.row,
        { left, top: place.top, width: place.width },
        { opacity: appearing, transform: [{ translateY }, { scale }] },
      ]}
    >
      <View ref={focusUnseenPlace} style={looks.unseenPlace} tabIndex={-1} />

      {choices.map(function showChoice(choice, slot) {
        return (
          <ReactionSlot
            isMine={choice.emoji == mineEmoji}
            key={choice.emoji}
            label={choice.label}
            slot={slot}
            {...slotProps}
          >
            <Text style={looks.emoji}>{choice.emoji}</Text>
          </ReactionSlot>
        )
      })}

      <ReactionSlot
        isMine={false}
        label={moreLabel}
        slot={choices.length}
        {...slotProps}
      >
        <View style={looks.more}>
          <PlusMark color={design.foreground} size={18} />
        </View>
      </ReactionSlot>
    </Animated.View>
  )
}

interface ReactionSlotProps {
  slot: number
  label: string
  isMine: boolean
  highlightedSlot: number | null
  takesFocus: boolean
  children: ReactNode
  onHighlight: (slot: number | null) => void
  onPick: (slot: number) => void
}

function ReactionSlot({
  slot,
  label,
  isMine,
  highlightedSlot,
  takesFocus,
  children,
  onHighlight,
  onPick,
}: ReactionSlotProps) {
  const looks = useLooks(describeLooks)
  const isHighlighted = highlightedSlot == slot
  const size = useSpring({
    toValue: pickSlotSize({ slot, highlightedSlot }),
    startValue: 0.3,
    delay: slot * SLOT_DELAY,
  })
  const rise = useSpring({ toValue: Number(isHighlighted), startValue: 0 })
  const translateY = rise.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -HIGHLIGHT_RISE],
  })

  const [focusFirst] = useState(function createFocus() {
    return function focusAppearedSlot(place: ViewInstance | null) {
      if (slot == 0 && takesFocus) {
        place?.focus()
      }
    }
  })

  function highlight() {
    onHighlight(slot)
  }

  function leave() {
    onHighlight(null)
  }

  function pick() {
    onPick(slot)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ selected: isMine }}
      onHoverIn={highlight}
      onHoverOut={leave}
      onPress={pick}
      ref={focusFirst}
      style={looks.slot}
    >
      {isMine && <View style={looks.mine} />}

      <Animated.View style={{ transform: [{ translateY }, { scale: size }] }}>
        {children}
      </Animated.View>

      {isHighlighted && (
        <View pointerEvents="none" style={looks.namePlace}>
          <Text numberOfLines={1} style={looks.name}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

interface FlyingReactionProps {
  emoji: string
  from: { x: number; y: number }
  to: { x: number; y: number }
  readLeft: (left: number, width: number) => number
  onLand: () => void
}

// The chosen reaction travels to its place on the message, in a small arc.
export function FlyingReaction({
  emoji,
  from,
  to,
  readLeft,
  onLand,
}: FlyingReactionProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [progress] = useState(function createProgress() {
    return new Animated.Value(0)
  })

  useEffect(
    function fly() {
      const flight = Animated.timing(progress, {
        toValue: 1,
        duration: FLIGHT_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: canUseNativeDriver(),
      })

      flight.start(function land({ finished }) {
        if (finished) {
          onLand()
        }
      })

      return function stopFlight() {
        flight.stop()
      }
    },
    [onLand, progress, timeScale],
  )

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [from.x - to.x, 0],
  })
  const highest = Math.min(from.y - to.y, 0) - ARC_HEIGHT
  const translateY = progress.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [from.y - to.y, highest, 0],
  })
  const scale = progress.interpolate({
    inputRange: [0, 0.3, 1],
    outputRange: [1, 1.35, 0.5],
  })

  return (
    <Animated.View
      aria-hidden={true}
      pointerEvents="none"
      style={[
        looks.flying,
        {
          left: readLeft(to.x - SLOT_SIZE / 2, SLOT_SIZE),
          top: to.y - SLOT_SIZE / 2,
        },
        { transform: [{ translateX }, { translateY }, { scale }] },
      ]}
    >
      <Text style={looks.emoji}>{emoji}</Text>
    </Animated.View>
  )
}

interface SpringPlan {
  toValue: number
  startValue: number
  delay?: number
}

function useSpring({ toValue, startValue, delay = 0 }: SpringPlan) {
  const isMotionReduced = useReducedMotion()
  const hasStarted = useRef(false)
  const [value] = useState(function createValue() {
    return new Animated.Value(startValue)
  })

  useEffect(
    function moveToPlace() {
      if (isMotionReduced) {
        value.setValue(toValue)
        return
      }

      const spring = Animated.spring(value, {
        toValue,
        // One after the other they appear, but none is late for the finger.
        delay: Number(hasStarted.current == false) * delay,
        stiffness: 460,
        damping: 26,
        mass: 0.8,
        useNativeDriver: canUseNativeDriver(),
      })

      spring.start()
      hasStarted.current = true
    },
    [delay, isMotionReduced, toValue, value],
  )

  return value
}

const SLOT_DELAY = 24
const HIGHLIGHT_RISE = 16
const FLIGHT_MILLISECONDS = 380
const ARC_HEIGHT = 26

interface SlotMoment {
  slot: number
  highlightedSlot: number | null
}

// The one under the finger grows and the others make room for it.
function pickSlotSize({ slot, highlightedSlot }: SlotMoment): number {
  if (highlightedSlot == null) {
    return 1
  }

  if (highlightedSlot == slot) {
    return 1.5
  }

  return 0.86
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    row: {
      position: 'absolute',
      height: ROW_HEIGHT,
      flexDirection: 'row',
      // The line around the row is part of its padding.
      padding: ROW_PADDING - 1,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: ROW_HEIGHT / 2,
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    unseenPlace: {
      position: 'absolute',
      opacity: 0,
    },
    slot: {
      width: SLOT_SIZE,
      height: SLOT_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: SLOT_SIZE / 2,
    },
    mine: {
      ...StyleSheet.absoluteFill,
      borderRadius: SLOT_SIZE / 2,
      backgroundColor: design.secondary,
    },
    emoji: {
      fontSize: 28,
      lineHeight: 34,
      textAlign: 'center',
    },
    more: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
      backgroundColor: design.secondary,
    },
    namePlace: {
      position: 'absolute',
      bottom: SLOT_SIZE + 22,
      width: SLOT_SIZE * 3,
      alignItems: 'center',
    },
    name: {
      overflow: 'hidden',
      paddingHorizontal: 9,
      paddingVertical: 3,
      borderRadius: 11,
      backgroundColor: design.foreground,
      color: design.background,
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 16,
    },
    flying: {
      position: 'absolute',
      width: SLOT_SIZE,
      height: SLOT_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
