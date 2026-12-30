import { useState } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TextInput } from '../words-and-labels/text'
import { splitFieldLook } from './android-field-look'

interface TextareaProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  value?: string
  defaultValue?: string
  onChangeText?: (typedText: string) => void
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  style?: StyleProp<TextStyle>
  entrance?: EntrancePreset
}

type TextareaWriting = Pick<
  TextareaProps,
  'value' | 'defaultValue' | 'onChangeText' | 'placeholder'
>

export function Textarea({
  label,
  value,
  defaultValue,
  onChangeText,
  placeholder,
  disabled = false,
  invalid = false,
  style,
  entrance,
}: TextareaProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [isFocused, setIsFocused] = useState(false)
  const isFieldDisabled = disabled

  const withTyped = includeTyped({}, value)
  const withDefault = includeDefault(withTyped, defaultValue)
  const withChange = includeChange(withDefault, onChangeText)
  const writing = includePlaceholder(withChange, placeholder)

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={label}
        aria-disabled={isFieldDisabled}
        aria-invalid={invalid}
        editable={isFieldDisabled == false}
        multiline={true}
        placeholderTextColor={design.mutedForeground}
        style={fieldLook}
        onBlur={handleBlur}
        onFocus={handleFocus}
        {...writing}
      />
    )
  }

  const wholeLook = [
    styles.field,
    isFocused && styles.focused,
    invalid && styles.invalid,
    isFieldDisabled && styles.disabled,
    style,
  ]

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    return (
      <Entrance preset={entrance} style={styles.fill}>
        <View style={frameLook}>{showField(wordsLook)}</View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={styles.fill}>
      {showField(wholeLook)}
    </Entrance>
  )
}

const textareaMinHeight = 64
const textareaLineHeight = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    field: {
      width: '100%',
      minHeight: textareaMinHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
      fontSize: design.labelSize,
      lineHeight: textareaLineHeight,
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

// Leave a missing string off the field so TextInput stays uncontrolled.
function includeTyped(
  writing: TextareaWriting,
  typed: string | undefined,
): TextareaWriting {
  if (typed == null) {
    return writing
  }

  return {
    ...writing,
    value: typed,
  }
}

function includeDefault(
  writing: TextareaWriting,
  defaultTyped: string | undefined,
): TextareaWriting {
  if (defaultTyped == null) {
    return writing
  }

  return {
    ...writing,
    defaultValue: defaultTyped,
  }
}

function includeChange(
  writing: TextareaWriting,
  onChangeText: ((typedText: string) => void) | undefined,
): TextareaWriting {
  if (onChangeText == null) {
    return writing
  }

  return {
    ...writing,
    onChangeText,
  }
}

function includePlaceholder(
  writing: TextareaWriting,
  placeholder: string | undefined,
): TextareaWriting {
  if (placeholder == null) {
    return writing
  }

  return {
    ...writing,
    placeholder,
  }
}

prepareStyles(createStyles)
