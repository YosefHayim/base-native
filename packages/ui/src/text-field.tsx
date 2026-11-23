import { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

import { theme } from './theme'

interface TextFieldProps {
  label: string
  writtenText: string
  placeholder: string
  onWrite: (writtenText: string) => void
}

export function TextField({
  label,
  writtenText,
  placeholder,
  onWrite,
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false)
  const labelId = 'text-field-label'

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleChangeText(nextWrittenText: string) {
    onWrite(nextWrittenText)
  }

  function pickRingLook() {
    const isRingShown = isFocused

    if (isRingShown) {
      return looks.ringOn
    }

    return looks.ringOff
  }

  const ringLook = pickRingLook()

  return (
    <View>
      <Text nativeID={labelId} style={looks.caption}>
        {label}
      </Text>
      <View style={[looks.ring, ringLook]}>
        <TextInput
          accessibilityLabel={label}
          accessibilityLabelledBy={labelId}
          placeholder={placeholder}
          placeholderTextColor={theme.mutedForeground}
          style={looks.field}
          value={writtenText}
          onBlur={handleBlur}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
        />
      </View>
    </View>
  )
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
    borderColor: 'transparent',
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
})
