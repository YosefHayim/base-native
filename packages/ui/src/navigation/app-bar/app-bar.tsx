import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Icon } from '../icons/icon'
import {
  AppBarCommandButton,
  AppBarFrame,
  type AppBarProps,
  AppBarTitle,
  keepAppBarCommands,
} from './app-bar-parts'

export {
  type AppBarCommand,
  type AppBarSide,
  keepAppBarCommands,
} from './app-bar-parts'

export function AppBar({
  commands,
  side = 'top',
  style,
  title,
  ...settings
}: AppBarProps) {
  const styles = useStyles(createStyles)
  const shownCommands = keepAppBarCommands(commands)

  return (
    <AppBarFrame
      {...settings}
      style={[styles.frame, style]}
      barStyle={[
        styles.bar,
        side == 'top' && styles.topEdge,
        side == 'bottom' && styles.bottomEdge,
      ]}
    >
      <AppBarTitle style={styles.title}>{title}</AppBarTitle>

      <View style={styles.commandRow}>
        {shownCommands.map(function showCommand(command) {
          return (
            <AppBarCommandButton
              key={command.name}
              command={command}
              style={[styles.command, command.disabled && styles.commandQuiet]}
              washStyle={styles.wash}
            >
              <Icon
                color="foreground"
                height={COMMAND_ICON_SIDE}
                name={command.icon}
                width={COMMAND_ICON_SIDE}
              />
            </AppBarCommandButton>
          )
        })}
      </View>
    </AppBarFrame>
  )
}

// A phone app bar is taller than a button.
const APP_BAR_HEIGHT = 56

const COMMAND_ICON_SIDE = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      width: '100%',
    },
    bar: {
      width: '100%',
      height: APP_BAR_HEIGHT,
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

prepareStyles(createStyles)
