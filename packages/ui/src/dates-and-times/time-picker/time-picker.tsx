import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { type TimePickerProps, TimePickerRoot } from './parts'

export function TimePicker(settings: TimePickerProps) {
  const styles = useStyles(createTimePickerStyles)

  return (
    <TimePickerRoot {...settings} frameStyle={styles.frame} looks={styles}>
      {/* The field and its wheels come below this caption. */}
      <Text aria-hidden={true} style={styles.caption}>
        {settings.label}
      </Text>
    </TimePickerRoot>
  )
}

// The date picker and the weekly hours take the looks of their time field from
// here too. The field reads these looks by their names.
/* eslint-disable react-native/no-unused-styles */
export function createTimePickerStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: design.captionGap,
    },
    caption: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },

    // The field.
    column: {
      alignSelf: 'stretch',
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      height: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    fieldDisabled: {
      opacity: design.disabledOpacity,
    },
    // The time you can type, in a browser.
    words: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      height: '100%',
      paddingVertical: 0,
      paddingStart: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      // The ring around the whole field replaces the browser's own outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    // The time you press, on a phone.
    pressedWords: {
      flexGrow: 1,
      flexShrink: 1,
      paddingStart: design.fieldPaddingHorizontal,
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    placeholder: {
      color: design.mutedForeground,
    },
    clockButton: {
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      paddingHorizontal: design.fieldPaddingHorizontal,
    },
    clockDrawing: {
      color: design.mutedForeground,
    },

    // What was wrong with a typed time, under the field.
    note: {
      marginTop: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    refusedNote: {
      color: design.destructiveInk,
    },
  })

  return styles
}

prepareStyles(createTimePickerStyles)
