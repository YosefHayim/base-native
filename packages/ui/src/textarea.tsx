import { useState } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
} from 'react-native'
import { splitFieldLook } from './android-field-look'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { TextInput } from './text'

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
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const [isFocused, setIsFocused] = useState(false)
  const isFieldDisabled = disabled
  const isEditable = isFieldDisabled == false
  const focusLook = pickFocusLook(isFocused, looks)
  const invalidLook = pickInvalidLook(invalid, looks)
  const disabledLook = pickDisabledLook(isFieldDisabled, looks)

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
        accessibilityState={{ disabled: isFieldDisabled }}
        aria-invalid={invalid}
        editable={isEditable}
        multiline={true}
        placeholderTextColor={design.mutedForeground}
        style={fieldLook}
        onBlur={handleBlur}
        onFocus={handleFocus}
        {...writing}
      />
    )
  }

  const wholeLook = [looks.field, focusLook, invalidLook, disabledLook, style]

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    return (
      <Entrance preset={entrance} style={looks.fill}>
        <View style={frameLook}>{showField(wordsLook)}</View>
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={looks.fill}>
      {showField(wholeLook)}
    </Entrance>
  )
}

const textareaMinHeight = 64
const textareaBorderWidth = 1
const textareaLineHeight = 20

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    field: {
      width: '100%',
      minHeight: textareaMinHeight,
      borderWidth: textareaBorderWidth,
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
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
    },
    invalid: {
      borderColor: design.destructive,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

// Leave a missing string off the field so TextInput stays uncontrolled.
function includeTyped(
  writing: TextareaWriting,
  typed: string | undefined,
): TextareaWriting {
  const isTypedMissing = typed == null

  if (isTypedMissing) {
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
  const isDefaultMissing = defaultTyped == null

  if (isDefaultMissing) {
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
  const isChangeMissing = onChangeText == null

  if (isChangeMissing) {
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
  const isPlaceholderMissing = placeholder == null

  if (isPlaceholderMissing) {
    return writing
  }

  return {
    ...writing,
    placeholder,
  }
}

function pickFocusLook(isFocused: boolean, looks: Looks) {
  if (isFocused) {
    return looks.focused
  }

  return null
}

function pickInvalidLook(isInvalid: boolean, looks: Looks) {
  const isBorderInvalid = isInvalid

  if (isBorderInvalid) {
    return looks.invalid
  }

  return null
}

function pickDisabledLook(isDisabled: boolean, looks: Looks) {
  const isFieldDisabled = isDisabled

  if (isFieldDisabled) {
    return looks.disabled
  }

  return null
}

prepareLooks(describeLooks)
