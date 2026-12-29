import { useId } from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { usePlayingPosition } from './audio-player-clock'
import { PlayingDirection } from './audio-player-wave'
import { PANEL_BUTTON_HEIGHT } from './mini-player-shape'

interface PanelButtonProps {
  isOpen: boolean
  label: string
  onPress: () => void
}

interface PressState {
  pressed: boolean
}

export function PanelButton({ isOpen, label, onPress }: PanelButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  let arrow: IconName = 'chevron-up'

  if (isOpen) {
    arrow = 'chevron-down'
  }

  function pickButtonLook({ pressed }: PressState) {
    return [looks.button, isOpen && looks.openButton, pressed && looks.pressed]
  }

  return (
    <View style={looks.buttonPlace}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={onPress}
        style={pickButtonLook}
      >
        <Text style={looks.words}>{label}</Text>
        <Icon
          color={design.foreground}
          name={arrow}
          strokeWidth={2}
          width={16}
        />
      </Pressable>
    </View>
  )
}

interface BarProgressProps {
  playing: boolean
  position: number
  seconds: number
}

export function BarProgress({ playing, position, seconds }: BarProgressProps) {
  const looks = useLooks(describeLooks)
  const { shown } = usePlayingPosition({
    position,
    playing,
    seconds,
    updatesPerSecond: 8,
  })
  const played = Math.min(shown / seconds, 1) * 100

  return (
    <PlayingDirection style={looks.progress}>
      <View style={[looks.played, { width: `${played}%` }]} />
    </PlayingDirection>
  )
}

interface GlowProps {
  tint: string
}

// The cover's own color falls softly on the player around it.
export function Glow({ tint }: GlowProps) {
  const looks = useLooks(describeLooks)
  const glowId = useId()

  return (
    <View aria-hidden={true} pointerEvents="none" style={looks.fill}>
      <Svg height="100%" width="100%">
        <Defs>
          <LinearGradient id={glowId} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={tint} stopOpacity="0.4" />
            <Stop offset="0.4" stopColor={tint} stopOpacity="0.18" />
            <Stop offset="0.85" stopColor={tint} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${glowId})`} height="100%" width="100%" />
      </Svg>
    </View>
  )
}

interface FocusEdgeProps {
  onReach: { current: ViewInstance | null }
}

// The keyboard goes round inside the grown player and not to what it covers.
export function FocusEdge({ onReach }: FocusEdgeProps) {
  if (Platform.OS != 'web') {
    return null
  }

  function goRound() {
    focusOn(onReach.current)
  }

  return <View aria-hidden={true} onFocus={goRound} tabIndex={0} />
}

export function focusOn(target: ViewInstance | null) {
  if (target == null) {
    return
  }

  if (Platform.OS == 'web') {
    target.focus()
    return
  }

  AccessibilityInfo.sendAccessibilityEvent(target, 'focus')
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      ...StyleSheet.absoluteFill,
    },
    buttonPlace: {
      alignItems: 'center',
    },
    button: {
      height: PANEL_BUTTON_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 18,
      paddingEnd: 14,
      borderRadius: PANEL_BUTTON_HEIGHT / 2,
    },
    openButton: {
      backgroundColor: design.secondary,
    },
    pressed: {
      opacity: 0.55,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    progress: {
      height: 2,
      overflow: 'hidden',
      borderRadius: 1,
      backgroundColor: design.border,
    },
    played: {
      height: 2,
      borderRadius: 1,
      backgroundColor: design.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
