import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { FormScroller, type KeyboardFormProps } from './keyboard-form-parts'

export type KeyboardFormBar = NonNullable<KeyboardFormProps['bar']>

export function KeyboardForm(settings: KeyboardFormProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <FormScroller
      settings={settings}
      style={[styles.fill, settings.style]}
      fillStyle={styles.fill}
      contentStyle={[styles.content, settings.contentStyle]}
      gap={design.dialogGap}
      barLooks={{
        style: styles.bar,
        moveStyle: styles.move,
        blockedStyle: styles.moveBlocked,
        pressedStyle: styles.pressed,
        placeStyle: styles.place,
        doneStyle: styles.done,
        doneWordsStyle: styles.doneLabel,
        arrowColor: design.foreground,
      }}
    />
  )
}

const BAR_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      flex: 1,
      minHeight: 0,
    },
    content: {
      gap: design.dialogGap,
      padding: design.dialogGap,
    },
    bar: {
      height: BAR_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      paddingHorizontal: design.actionGap,
      borderTopWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    move: {
      width: 40,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    moveBlocked: {
      opacity: 0.3,
    },
    pressed: {
      backgroundColor: design.secondary,
    },
    place: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    done: {
      height: 36,
      justifyContent: 'center',
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
    },
    doneLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
