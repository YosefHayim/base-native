import { useId, useState } from 'react'
import {
  type KeyboardTypeOptions,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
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
  entrance?: EntrancePreset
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
  entrance = 'rise',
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

  function pickBorderLook() {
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

  const borderLook = pickBorderLook()
  const invalidLook = pickInvalidLook()
  const shellLook = pickShellLook()

  return (
    <Entrance preset={entrance} style={style}>
      <View style={shellLook}>
        <Text nativeID={labelId} style={looks.caption}>
          {label}
        </Text>
        <View style={[looks.frame, isFocused && looks.ring]}>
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
            style={[looks.field, borderLook, invalidLook]}
            value={value}
            onBlur={handleBlur}
            onChangeText={handleType}
            onFocus={handleFocus}
          />
        </View>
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
      // Android's own padding would push the words up.
      paddingVertical: 0,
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
    },
    // Android drops a field's padding when the field itself gets a shadow.
    frame: {
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
    },
    ring: {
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
