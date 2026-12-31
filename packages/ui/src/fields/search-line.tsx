import type { ComponentProps, ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useFieldFocus } from '../hooks/use-field-focus'
import { SearchIcon } from '../icons/single/search-glyph'
import { TextInput } from '../words-and-labels/text/text'

interface SearchLineProps extends ComponentProps<typeof TextInput> {
  // Stands at the end of the line, such as a button that closes the list.
  children?: ReactNode
}

// The search on top of a list, from edge to edge and without a frame. The row
// that Enter takes has the clear mark, so this line answers quietly: its lens
// gets the color of ink and the line below it gets darker.
export function SearchLine({
  children,
  editable = true,
  onBlur,
  onFocus,
  style,
  ...fieldProps
}: SearchLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { isFocused, enterField, leaveField } = useFieldFocus()
  let lensColor = design.mutedForeground

  if (isFocused) {
    lensColor = design.foreground
  }

  return (
    <View
      style={[
        styles.line,
        isFocused && styles.lineInUse,
        editable == false && styles.disabled,
      ]}
    >
      <SearchIcon color={lensColor} width={16} />

      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        placeholderTextColor={design.mutedForeground}
        underlineColorAndroid={design.transparent}
        {...fieldProps}
        editable={editable}
        onBlur={function leave(event) {
          leaveField()
          onBlur?.(event)
        }}
        onFocus={function enter(event) {
          enterField()
          onFocus?.(event)
        }}
        style={[styles.words, style]}
      />

      {children}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      height: design.controlHeightLarge,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
    },
    lineInUse: {
      borderBottomColor: design.input,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    words: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      margin: 0,
      padding: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      // The line shows the focus, so the box of the words draws no ring.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
