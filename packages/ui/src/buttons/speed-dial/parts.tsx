import { createContext, type ReactNode, useContext, useEffect } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { englishSpeedDialWords } from './words'

export type SpeedDialTap = 'round' | 'labeled' | 'scrim'

export interface SpeedDialAfterTap {
  open: boolean
  runsButton: boolean
}

export interface SpeedDialButton {
  label: string
  icon: IconName
  onPress?: () => void
}

export interface SpeedDialProps {
  buttons: readonly SpeedDialButton[]
  openLabel?: string
  closeLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function pickSpeedDialTap(
  tap: SpeedDialTap,
  isOpen: boolean,
): SpeedDialAfterTap {
  switch (tap) {
    case 'round':
      return { open: isOpen == false, runsButton: false }

    case 'labeled':
      return { open: false, runsButton: true }

    case 'scrim':
      return { open: false, runsButton: false }
  }
}

function useSpeedDialState({
  buttons,
  openLabel,
  closeLabel,
  open,
  defaultOpen = false,
  onOpenChange,
  riseDistance,
}: SpeedDialProps & { riseDistance: number }) {
  const words = useWords('speedDial', englishSpeedDialWords)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const reveal = useAnimatedValue(pickReveal(isOpen))
  const rise = useAnimatedValue(pickRise(isOpen, riseDistance))

  useEffect(
    function playReveal() {
      const isNativeDriver = canUseNativeDriver()
      const nextReveal = pickReveal(isOpen)
      const nextRise = pickRise(isOpen, riseDistance)

      const fade = Animated.timing(reveal, {
        toValue: nextReveal,
        duration: REVEAL_MILLISECONDS * fadeScale,
        useNativeDriver: isNativeDriver,
      })

      const lift = Animated.timing(rise, {
        toValue: nextRise,
        duration: REVEAL_MILLISECONDS * timeScale,
        useNativeDriver: isNativeDriver,
      })

      const revealMotion = Animated.parallel([fade, lift])

      revealMotion.start()

      return function stopReveal() {
        revealMotion.stop()
      }
    },
    [fadeScale, isOpen, reveal, rise, riseDistance, timeScale],
  )

  function pressRound() {
    const afterTap = pickSpeedDialTap('round', isOpen)

    changeOpen(afterTap.open)
  }

  function pressScrim() {
    const afterTap = pickSpeedDialTap('scrim', isOpen)

    changeOpen(afterTap.open)
  }

  function pressButton(button: SpeedDialButton) {
    const afterTap = pickSpeedDialTap('labeled', isOpen)

    if (afterTap.runsButton) {
      button.onPress?.()
    }

    changeOpen(afterTap.open)
  }

  const riseLook = {
    opacity: reveal,
    transform: [{ translateY: rise }],
  }

  return {
    buttons,
    openLabel: openLabel ?? words.openActions,
    closeLabel: closeLabel ?? words.closeActions,
    isOpen,
    riseLook,
    pressRound,
    pressScrim,
    pressButton,
  }
}

const Dial = createContext<ReturnType<typeof useSpeedDialState> | null>(null)

function useDial() {
  const dial = useContext(Dial)

  if (dial == null) {
    throw new Error('This part belongs inside a SpeedDialBox.')
  }

  return dial
}

interface SpeedDialBoxProps extends SpeedDialProps {
  children: ReactNode
  riseDistance: number
  stageStyle: StyleProp<ViewStyle>
  openStageStyle: StyleProp<ViewStyle>
}

export function SpeedDialBox({
  children,
  stageStyle,
  openStageStyle,
  style,
  entrance,
  ...settings
}: SpeedDialBoxProps) {
  const dial = useSpeedDialState(settings)

  return (
    <Entrance preset={entrance} style={style}>
      <View style={[stageStyle, dial.isOpen && openStageStyle]}>
        <Dial.Provider value={dial}>{children}</Dial.Provider>
      </View>
    </Entrance>
  )
}

interface SpeedDialScrimProps {
  style: StyleProp<ViewStyle>
  pressStyle: StyleProp<ViewStyle>
}

// The dimmed page behind the open buttons. A tap on it closes them.
export function SpeedDialScrim({ style, pressStyle }: SpeedDialScrimProps) {
  const dial = useDial()

  if (dial.isOpen == false) {
    return null
  }

  return (
    <View style={style}>
      <Pressable
        accessibilityLabel={dial.closeLabel}
        accessibilityRole="button"
        onPress={dial.pressScrim}
        style={pressStyle}
      />
    </View>
  )
}

interface SpeedDialStackProps {
  style: StyleProp<ViewStyle>
  children: (button: SpeedDialButton, isPressed: boolean) => ReactNode
}

export function SpeedDialStack({ style, children }: SpeedDialStackProps) {
  const dial = useDial()

  if (dial.isOpen == false) {
    return null
  }

  return (
    <Animated.View style={[style, dial.riseLook]}>
      {dial.buttons.map(function showButton(button) {
        return (
          <Pressable
            accessibilityRole="button"
            key={button.label}
            onPress={function pressThisButton() {
              dial.pressButton(button)
            }}
          >
            {function showFace({ pressed }) {
              return children(button, pressed)
            }}
          </Pressable>
        )
      })}
    </Animated.View>
  )
}

interface SpeedDialRoundProps {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: (isOpen: boolean) => ReactNode
}

export function SpeedDialRound({
  style,
  pressedStyle,
  children,
}: SpeedDialRoundProps) {
  const dial = useDial()
  let label = dial.openLabel

  if (dial.isOpen) {
    label = dial.closeLabel
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={dial.isOpen}
      onPress={dial.pressRound}
      style={function pickRoundLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children(dial.isOpen)}
    </Pressable>
  )
}

function pickReveal(isOpen: boolean): number {
  if (isOpen) {
    return 1
  }

  return 0
}

function pickRise(isOpen: boolean, riseDistance: number): number {
  if (isOpen) {
    return 0
  }

  return riseDistance
}

const REVEAL_MILLISECONDS = 200
