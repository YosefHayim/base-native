import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { TextareaInput, type TextareaProps } from './parts'

export function Textarea(settings: TextareaProps) {
  const styles = useStyles(createStyles)

  return (
    <TextareaInput
      {...settings}
      frameStyle={styles.fill}
      fieldStyle={styles.field}
      focusedStyle={styles.focused}
      invalidStyle={styles.invalid}
      disabledStyle={styles.disabled}
    />
  )
}

const MINIMUM_HEIGHT = 64
const LINE_HEIGHT = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    field: {
      width: '100%',
      minHeight: MINIMUM_HEIGHT,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
      fontSize: design.labelSize,
      lineHeight: LINE_HEIGHT,
      color: design.foreground,
      // Android centers a multiline field unless the text starts at the top.
      textAlignVertical: 'top',
      // The ring below replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    focused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    invalid: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
