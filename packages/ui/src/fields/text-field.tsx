import { useId, useState } from 'react'
import {
  type KeyboardTypeOptions,
  Platform,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'
import { splitFieldLook } from './android-field-look'

export type FieldKind =
  'text' | 'email' | 'password' | 'number' | 'telephone' | 'url'

interface TextFieldProps {
  label: string
  value: string
  placeholder: string
  onChangeText: (typedText: string) => void
  kind?: FieldKind
  disabled?: boolean
  invalid?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset | undefined
}

export function TextField({
  label,
  value,
  placeholder,
  onChangeText,
  kind = 'text',
  disabled: isDisabled = false,
  invalid: isInvalid = false,
  style,
  entrance,
}: TextFieldProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const [isFocused, setIsFocused] = useState(false)
  const labelId = useId()
  const keyboardType = readKeyboardType(kind)
  const autoCapitalize = readCapitalize(kind)

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleType(nextTypedText: string) {
    onChangeText(nextTypedText)
  }

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={labelId}
        accessibilityState={{ disabled: isDisabled }}
        aria-invalid={isInvalid}
        autoCapitalize={autoCapitalize}
        editable={isDisabled == false}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        secureTextEntry={kind == 'password'}
        style={fieldLook}
        value={value}
        onBlur={handleBlur}
        onChangeText={handleType}
        onFocus={handleFocus}
      />
    )
  }

  const wholeLook = [
    looks.field,
    isFocused && looks.fieldFocused,
    isInvalid && looks.fieldInvalid,
  ]
  let field = showField(wholeLook)

  if (Platform.OS == 'android') {
    const { frameLook, wordsLook } = splitFieldLook(wholeLook)

    // Android's own padding would push the words up.
    field = (
      <View style={frameLook}>
        {showField([wordsLook, { paddingVertical: 0 }])}
      </View>
    )
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View style={isDisabled && looks.disabled}>
        <Text nativeID={labelId} style={looks.caption}>
          {label}
        </Text>
        {field}
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

function readKeyboardType(fieldKind: FieldKind): KeyboardTypeOptions {
  switch (fieldKind) {
    case 'email':
      return 'email-address'

    case 'number':
      return 'numeric'

    case 'telephone':
      return 'phone-pad'

    case 'url':
      return 'url'

    case 'password':
      return 'default'

    case 'text':
      return 'default'
  }
}

function readCapitalize(fieldKind: FieldKind) {
  if (fieldKind == 'text') {
    return 'sentences' as const
  }

  return 'none' as const
}

prepareLooks(describeLooks)
