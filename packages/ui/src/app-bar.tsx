import { useState } from 'react'
import {
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Entrance, type EntrancePreset } from './entrance'
import { Icon, type IconName } from './icon'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useFadeScale } from './use-reduced-motion'

// A phone app bar is taller than a button.
const appBarHeight = 56

const commandIconSide = 20
const washMilliseconds = 120
const washResting = 0
const washPressed = 1

// A phone bar keeps a handful of commands. Later ones are left off.
const appBarCommandLimit = 4

export type AppBarSide = 'top' | 'bottom'

export interface AppBarCommand {
  icon: IconName
  disabled: boolean
  label: string
  name: string
  onPress: (() => void) | null
}

interface AppBarProps {
  commands: readonly AppBarCommand[]
  entrance?: EntrancePreset
  side?: AppBarSide
  style?: StyleProp<ViewStyle>
  title: string
}

interface AppBarCommandPlateProps {
  command: AppBarCommand
}

export function keepAppBarCommands<Command>(
  commands: readonly Command[],
): readonly Command[] {
  return commands.slice(0, appBarCommandLimit)
}

function AppBarCommandPlate({ command }: AppBarCommandPlateProps) {
  const looks = useLooks(describeLooks)
  const fadeScale = useFadeScale()
  const [wash] = useState(function createWash() {
    return new Animated.Value(washResting)
  })

  function handlePressIn() {
    const isPressBlocked = command.disabled

    if (isPressBlocked) {
      return
    }

    fadeAppBarWash(wash, washPressed, fadeScale)
  }

  function handlePressOut() {
    fadeAppBarWash(wash, washResting, fadeScale)
  }

  function handlePress() {
    const isPressBlocked = command.disabled

    if (isPressBlocked) {
      return
    }

    const press = command.onPress

    if (press == null) {
      return
    }

    press()
  }

  const plateLook = pickCommandPlateLook(command.disabled, looks)
  const washLook = {
    opacity: wash,
  }

  return (
    <Pressable
      accessibilityLabel={command.label}
      accessibilityRole="button"
      accessibilityState={{ disabled: command.disabled }}
      disabled={command.disabled}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={plateLook}
    >
      <Animated.View pointerEvents="none" style={[looks.wash, washLook]} />
      <Icon
        color="foreground"
        height={commandIconSide}
        name={command.icon}
        width={commandIconSide}
      />
    </Pressable>
  )
}

function showCommand(command: AppBarCommand) {
  return <AppBarCommandPlate command={command} key={command.name} />
}

export function AppBar({
  commands,
  entrance,
  side = 'top',
  style,
  title,
}: AppBarProps) {
  const looks = useLooks(describeLooks)
  const shownCommands = keepAppBarCommands(commands)
  const barLook = pickBarLook(side, looks)

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View accessibilityRole="toolbar" style={barLook}>
        <Text accessibilityRole="header" numberOfLines={1} style={looks.title}>
          {title}
        </Text>

        <View style={looks.commandRow}>{shownCommands.map(showCommand)}</View>
      </View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      width: '100%',
      height: appBarHeight,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: theme.buttonPaddingSmall,
      gap: theme.actionGap,
      backgroundColor: theme.background,
    },
    topEdge: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    bottomEdge: {
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    title: {
      flexGrow: 1,
      flexShrink: 1,
      color: theme.foreground,
      fontSize: theme.titleSize,
      fontWeight: '600',
    },
    commandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      gap: theme.captionGap,
    },
    command: {
      width: theme.controlHeight,
      height: theme.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
    },
    commandReady: {
      opacity: 1,
    },
    commandQuiet: {
      opacity: theme.disabledOpacity,
    },
    wash: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: theme.accent,
      borderRadius: theme.radiusMedium,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickBarLook(place: AppBarSide, looks: Looks) {
  switch (place) {
    case 'top':
      return [looks.bar, looks.topEdge]

    case 'bottom':
      return [looks.bar, looks.bottomEdge]
  }
}

function pickCommandPlateLook(isDisabled: boolean, looks: Looks) {
  if (isDisabled) {
    return [looks.command, looks.commandQuiet]
  }

  return [looks.command, looks.commandReady]
}

function fadeAppBarWash(
  wash: Animated.Value,
  nextWash: number,
  fadeScale: number,
) {
  const isWeb = Platform.OS == 'web'

  const fade = Animated.timing(wash, {
    toValue: nextWash,
    duration: washMilliseconds * fadeScale,
    useNativeDriver: isWeb == false,
  })

  fade.start()
}

prepareLooks(describeLooks)
