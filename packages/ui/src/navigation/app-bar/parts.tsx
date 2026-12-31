// How an app bar works. How it looks is in app-bar.tsx.
import type { ReactNode } from 'react'
import {
  Animated,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale } from '../../hooks/use-reduced-motion'
import type { IconName } from '../../icons/icon/icon'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'

export type AppBarSide = 'top' | 'bottom'

export interface AppBarCommand {
  icon: IconName
  disabled: boolean
  label: string
  name: string
  onPress: (() => void) | null
}

export interface AppBarProps {
  commands: readonly AppBarCommand[]
  entrance?: EntrancePreset
  side?: AppBarSide
  style?: StyleProp<ViewStyle>
  title: string
}

// A phone bar keeps a handful of commands. Later ones are left off.
const appBarCommandLimit = 4

const washMilliseconds = 120
const washResting = 0
const washPressed = 1

export function keepAppBarCommands<Command>(
  commands: readonly Command[],
): readonly Command[] {
  return commands.slice(0, appBarCommandLimit)
}

interface AppBarFrameProps {
  entrance?: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  barStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function AppBarFrame({
  entrance,
  style,
  barStyle,
  children,
}: AppBarFrameProps) {
  return (
    <Entrance preset={entrance} style={style}>
      <View accessibilityRole="toolbar" style={barStyle}>
        {children}
      </View>
    </Entrance>
  )
}

interface AppBarTitleProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

export function AppBarTitle({ style, children }: AppBarTitleProps) {
  return (
    <Text accessibilityRole="header" numberOfLines={1} style={style}>
      {children}
    </Text>
  )
}

interface AppBarCommandButtonProps {
  command: AppBarCommand
  style: StyleProp<ViewStyle>
  // Fades in under a finger.
  washStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function AppBarCommandButton({
  command,
  style,
  washStyle,
  children,
}: AppBarCommandButtonProps) {
  const fadeScale = useFadeScale()
  const wash = useAnimatedValue(washResting)

  function fadeWash(nextWash: number) {
    const fade = Animated.timing(wash, {
      toValue: nextWash,
      duration: washMilliseconds * fadeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    fade.start()
  }

  function handlePressIn() {
    if (command.disabled) {
      return
    }

    fadeWash(washPressed)
  }

  function handlePressOut() {
    fadeWash(washResting)
  }

  function handlePress() {
    if (command.disabled) {
      return
    }

    command.onPress?.()
  }

  return (
    <Pressable
      accessibilityLabel={command.label}
      accessibilityRole="button"
      aria-disabled={command.disabled}
      disabled={command.disabled}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={style}
    >
      <Animated.View
        pointerEvents="none"
        style={[washStyle, { opacity: wash }]}
      />
      {children}
    </Pressable>
  )
}
