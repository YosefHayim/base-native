import { type ComponentRef, useEffect } from 'react'
import {
  Animated,
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  type View,
} from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import type { SeatKind } from './seat-map-rules'

export type SeatLook = 'free' | 'taken' | 'chosen'

interface SeatMarkProps {
  look: SeatLook
  kind?: SeatKind | undefined
  side: number
}

interface SeatButtonProps extends SeatMarkProps {
  id: string
  name: string
  left: number
  top: number
  tilt: number
  isTabStop: boolean
  isLocked: boolean
  onSeatPress: (id: string) => void
  onSeatKey: (id: string, event: KeyDownEvent) => void
  onSeatFocus: (id: string) => void
  onSeatMount: (id: string, view: ComponentRef<typeof View> | null) => void
}

const BACK = 'M5 11V7.5Q5 3 12 3T19 7.5V11Z'
const ARMS = 'M2.5 10v7.5q0 3 3 3h13q3 0 3-3V10'
const CUSHION = 'M6 13h12v2.5q0 1.5-1.500 1.5h-9Q6 17 6 15.500Z'
// A taken seat has its cushion folded up: only a low, closed back is left.
const FOLDED =
  'M4.5 17v-7Q4.500 6 12 6t7.500 4v7q0 1.500-1.500 1.500H6Q4.500 18.500 4.500 17Z'

export function SeatMark({ look, kind, side }: SeatMarkProps) {
  const design = useDesign()

  if (look == 'taken') {
    return (
      <Svg height={side} viewBox="0 0 24 24" width={side}>
        <Path d={FOLDED} fill={design.switchTrack} opacity={0.85} />
      </Svg>
    )
  }

  let ink = design.mutedForeground
  let fill = design.card

  if (look == 'chosen') {
    ink = design.primary
    fill = design.primary
  }

  if (kind == 'wheelchair') {
    let glyphInk = design.foreground

    if (look == 'chosen') {
      glyphInk = design.primaryForeground
    }

    return (
      <Svg height={side} viewBox="0 0 24 24" width={side}>
        <Rect
          fill={fill}
          height={20}
          rx={6}
          stroke={ink}
          strokeWidth={1.5}
          width={20}
          x={2}
          y={2}
        />
        <Circle cx={11} cy={6.5} fill={glyphInk} r={1.6} />
        <Path
          d="M11 9v5h4l1.500 4M9 12a4 4 0 1 0 5 5.500"
          fill="none"
          stroke={glyphInk}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
        />
      </Svg>
    )
  }

  return (
    <Svg height={side} viewBox="0 0 24 24" width={side}>
      <Path d={BACK} fill={fill} stroke={ink} strokeWidth={1.5} />
      <Path d={CUSHION} fill={fill} stroke={ink} strokeWidth={1} />
      <Path
        d={ARMS}
        fill="none"
        stroke={ink}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
      {look == 'chosen' && (
        <Path
          d="M8.500 8.500l2.500 2.500 4.500-4.500"
          fill="none"
          stroke={design.primaryForeground}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      )}
      {kind == 'legroom' && (
        <Path
          d="M7 23h10"
          stroke={design.foreground}
          strokeLinecap="round"
          strokeWidth={2}
        />
      )}
    </Svg>
  )
}

export function SeatButton({
  id,
  name,
  look,
  kind,
  side,
  left,
  top,
  tilt,
  isTabStop,
  isLocked,
  onSeatPress,
  onSeatKey,
  onSeatFocus,
  onSeatMount,
}: SeatButtonProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const size = useAnimatedValue(1)
  const isChosen = look == 'chosen'
  const isUnavailable = isLocked || look == 'taken'
  let tabIndex: 0 | -1 = -1

  if (isTabStop) {
    tabIndex = 0
  }

  useEffect(
    function settleChosenSeat() {
      if (isChosen == false || isMotionReduced) {
        size.setValue(1)
        return
      }

      size.setValue(0.7)
      Animated.spring(size, {
        toValue: 1,
        friction: 4,
        tension: 160,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isChosen, isMotionReduced, size],
  )

  function press() {
    onSeatPress(id)
  }

  function pressKey(event: KeyDownEvent) {
    onSeatKey(id, event)
  }

  function takeFocus() {
    onSeatFocus(id)
  }

  function mount(view: ComponentRef<typeof View> | null) {
    onSeatMount(id, view)
  }

  const place = {
    left,
    top,
    width: side,
    height: side,
    transform: [{ rotate: `${tilt}deg` }],
  }

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      accessibilityState={{ disabled: isUnavailable, selected: isChosen }}
      aria-disabled={isUnavailable}
      aria-pressed={isChosen}
      onFocus={takeFocus}
      onKeyDown={pressKey}
      onPress={press}
      ref={mount}
      style={[looks.seat, place]}
      tabIndex={tabIndex}
    >
      <Animated.View style={{ transform: [{ scale: size }] }}>
        <SeatMark kind={kind} look={look} side={side} />
      </Animated.View>
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    seat: {
      position: 'absolute',
      borderRadius: design.radiusMedium,
    },
  })

  return looks
}

prepareLooks(describeLooks)
