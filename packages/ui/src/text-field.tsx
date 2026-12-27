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
import { splitFieldLook } from './android-field-look'
import { Entrance, type EntrancePreset } from './entrance'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  const theme = useTheme()
  const [isFocused, setIsFocused] = useState(false)
  const labelId = useId()
  const keyboardType = readKeyboardType(kind)
  const autoCapitalize = readCapitalize(kind)
  const isPassword = kind == 'password'
  const isFieldEditable = isDisabled == false

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleType(nextTypedText: string) {
    onChangeText(nextTypedText)
  }

  function pickRingLook() {
    if (isFocused) {
      return looks.fieldFocused
    }

    return null
  }

  function pickInvalidLook() {
    if (isInvalid) {
      return looks.fieldInvalid
    }

    return null
  }

  function pickShellLook() {
    const isFieldDisabled = isDisabled

    if (isFieldDisabled) {
      return looks.disabled
    }

    return null
  }

  const ringLook = pickRingLook()
  const invalidLook = pickInvalidLook()
  const shellLook = pickShellLook()

  function showField(fieldLook: StyleProp<TextStyle>) {
    return (
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={labelId}
        accessibilityState={{ disabled: isDisabled }}
        aria-invalid={isInvalid}
        autoCapitalize={autoCapitalize}
        editable={isFieldEditable}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={theme.mutedForeground}
        secureTextEntry={isPassword}
        style={fieldLook}
        value={value}
        onBlur={handleBlur}
        onChangeText={handleType}
        onFocus={handleFocus}
      />
    )
  }

  const wholeLook = [looks.field, ringLook, invalidLook]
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
      <View style={shellLook}>
        <Text nativeID={labelId} style={looks.caption}>
          {label}
        </Text>
        {field}
      </View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    caption: {
      marginBottom: theme.captionGap,
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    field: {
      height: theme.controlHeight,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.input,
      backgroundColor: theme.background,
      color: theme.foreground,
      fontSize: theme.labelSize,
      // The ring below replaces the browser's own focus outline.
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    fieldFocused: {
      borderColor: theme.ring,
      boxShadow: [
        {
          offsetX: 0,
          offsetY: 0,
          blurRadius: 0,
          spreadDistance: theme.focusRingWidth,
          color: theme.focusRing,
        },
      ],
    },
    fieldInvalid: {
      borderColor: theme.destructive,
    },
    disabled: {
      opacity: theme.disabledOpacity,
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
  const isPlainText = fieldKind == 'text'

  if (isPlainText) {
    return 'sentences' as const
  }

  return 'none' as const
}

prepareLooks(describeLooks)
