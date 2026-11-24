import { useId, useState } from 'react'
import {
  type KeyboardTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type FieldKind =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'telephone'
  | 'url'

interface TextFieldProps {
  label: string
  typedText: string
  placeholder: string
  onType: (typedText: string) => void
  fieldKind?: FieldKind
  isDisabled?: boolean
  isInvalid?: boolean
  entrance?: EntrancePreset
}

const looks = StyleSheet.create({
  caption: {
    marginBottom: theme.captionGap,
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  ring: {
    borderRadius: theme.radiusMedium + theme.focusRingWidth,
    borderWidth: theme.focusRingWidth,
  },
  ringOff: {
    borderColor: theme.transparent,
  },
  ringOn: {
    borderColor: theme.focusRing,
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
  },
  fieldInvalid: {
    borderColor: theme.destructive,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
})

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

export function TextField({
  label,
  typedText,
  placeholder,
  onType,
  fieldKind = 'text',
  isDisabled = false,
  isInvalid = false,
  entrance = 'rise',
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false)
  const labelId = useId()
  const keyboardType = readKeyboardType(fieldKind)
  const autoCapitalize = readCapitalize(fieldKind)
  const isPassword = fieldKind == 'password'
  const isFieldEditable = isDisabled == false

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleType(nextTypedText: string) {
    onType(nextTypedText)
  }

  function pickRingLook() {
    const isRingShown = isFocused

    if (isRingShown) {
      return looks.ringOn
    }

    return looks.ringOff
  }

  function pickFieldLook() {
    const isFieldInvalid = isInvalid

    if (isFieldInvalid) {
      return [looks.field, looks.fieldInvalid]
    }

    return looks.field
  }

  function pickShellLook() {
    const isFieldDisabled = isDisabled

    if (isFieldDisabled) {
      return looks.disabled
    }

    return null
  }

  const ringLook = pickRingLook()
  const fieldLook = pickFieldLook()
  const shellLook = pickShellLook()

  return (
    <Entrance preset={entrance}>
      <View style={shellLook}>
        <Text nativeID={labelId} style={looks.caption}>
          {label}
        </Text>
        <View style={[looks.ring, ringLook]}>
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
            value={typedText}
            onBlur={handleBlur}
            onChangeText={handleType}
            onFocus={handleFocus}
          />
        </View>
      </View>
    </Entrance>
  )
}
