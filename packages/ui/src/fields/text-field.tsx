import { StyleSheet } from 'react-native'

import { drawFocusRing } from '../design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  TextFieldBox,
  TextFieldCaption,
  TextFieldInput,
  type TextFieldProps,
} from './text-field-parts'

export type { FieldKind } from './text-field-parts'

export function TextField(settings: TextFieldProps) {
  const styles = useStyles(createStyles)

  return (
    <TextFieldBox {...settings} dimmedStyle={styles.disabled}>
      <TextFieldCaption style={styles.caption} />
      <TextFieldInput
        style={styles.field}
        focusedStyle={styles.fieldFocused}
        invalidStyle={styles.fieldInvalid}
      />
    </TextFieldBox>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    caption: {
      marginBottom: design.captionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    field: {
      height: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.input,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: design.labelSize,
      // The ring below replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    fieldInvalid: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
