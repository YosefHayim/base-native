// How a textarea works. How it looks is in textarea.tsx.
import { useState } from 'react'
import {
  Platform,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { TextInput } from '../../words-and-labels/text/text'
import { splitFieldLook } from '../android-field-look'
import { useSpokenLabel } from '../field/words'

export interface TextareaProps {
  // What a screen reader says. In a Field, its label is said by itself.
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

interface TextareaInputProps extends TextareaProps {
  frameStyle: StyleProp<ViewStyle>
  fieldStyle: StyleProp<TextStyle>
  focusedStyle: StyleProp<TextStyle>
  invalidStyle: StyleProp<TextStyle>
  disabledStyle: StyleProp<TextStyle>
}

type TextareaWriting = Pick<
  TextareaProps,
  'value' | 'defaultValue' | 'onChangeText' | 'placeholder'
>

export function TextareaInput({
  label,
  value,
  defaultValue,
  onChangeText,
  placeholder,
  disabled = false,
  invalid = false,
  style,
  entrance,
  frameStyle,
  fieldStyle,
  focusedStyle,
  invalidStyle,
  disabledStyle,
}: TextareaInputProps) {
  const design = useDesign()
  const spokenLabel = useSpokenLabel(label)
  const [isFocused, setIsFocused] = useState(false)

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
        accessibilityLabel={spokenLabel}
        aria-disabled={disabled}
        aria-invalid={invalid}
        editable={disabled == false}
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
    fieldStyle,
    isFocused && focusedStyle,
    invalid && invalidStyle,
    disabled && disabledStyle,
    style,
  ]
  let field = showField(wholeLook)

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    field = <View style={frameLook}>{showField(wordsLook)}</View>
  }

  return (
    <Entrance preset={entrance} style={frameStyle}>
      {field}
    </Entrance>
  )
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
