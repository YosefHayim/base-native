import {
  Animated,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useFadeScale } from '../hooks/use-reduced-motion'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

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
  const styles = useStyles(createStyles)
  const fadeScale = useFadeScale()
  const wash = useAnimatedValue(washResting)

  function handlePressIn() {
    if (command.disabled) {
      return
    }

    fadeAppBarWash(wash, washPressed, fadeScale)
  }

  function handlePressOut() {
    fadeAppBarWash(wash, washResting, fadeScale)
  }

  function handlePress() {
    if (command.disabled) {
      return
    }

    const press = command.onPress

    if (press == null) {
      return
    }

    press()
  }

  const plateLook = pickCommandPlateLook(command.disabled, styles)
  const washLook = {
    opacity: wash,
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
      style={plateLook}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washLook]} />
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
  const styles = useStyles(createStyles)
  const shownCommands = keepAppBarCommands(commands)
  const barLook = pickBarLook(side, styles)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View accessibilityRole="toolbar" style={barLook}>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Text>

        <View style={styles.commandRow}>{shownCommands.map(showCommand)}</View>
      </View>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      width: '100%',
      height: appBarHeight,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      gap: design.actionGap,
      backgroundColor: design.background,
    },
    topEdge: {
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    bottomEdge: {
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    title: {
      flexGrow: 1,
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    commandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
      gap: design.captionGap,
    },
    command: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    commandReady: {
      opacity: 1,
    },
    commandQuiet: {
      opacity: design.disabledOpacity,
    },
    wash: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.accent,
      borderRadius: design.radiusMedium,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickBarLook(place: AppBarSide, styles: Styles) {
  switch (place) {
    case 'top':
      return [styles.bar, styles.topEdge]

    case 'bottom':
      return [styles.bar, styles.bottomEdge]
  }
}

function pickCommandPlateLook(isDisabled: boolean, styles: Styles) {
  if (isDisabled) {
    return [styles.command, styles.commandQuiet]
  }

  return [styles.command, styles.commandReady]
}

function fadeAppBarWash(
  wash: Animated.Value,
  nextWash: number,
  fadeScale: number,
) {
  const fade = Animated.timing(wash, {
    toValue: nextWash,
    duration: washMilliseconds * fadeScale,
    useNativeDriver: canUseNativeDriver(),
  })

  fade.start()
}

prepareStyles(createStyles)
