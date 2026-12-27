import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { type PriceHandle, readTypedPrice } from './price-range-rules'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface PriceFieldProps {
  handle: PriceHandle
  label: string
  price: number
  // What the field shows while nobody types in it.
  shownPrice: string
  disabled: boolean
  onPriceTyped: (handle: PriceHandle, price: number) => void
}

export function PriceField({
  handle,
  label,
  price,
  shownPrice,
  disabled,
  onPriceTyped,
}: PriceFieldProps) {
  const looks = useLooks(describeLooks)
  // Null while nobody types.
  const [typedText, setTypedText] = useState<string | null>(null)
  const isTyping = typedText != null

  function startTyping() {
    setTypedText(String(price))
  }

  function finishTyping() {
    const typedPrice = readTypedPrice(typedText ?? '')

    setTypedText(null)

    if (typedPrice != null && typedPrice != price) {
      onPriceTyped(handle, typedPrice)
    }
  }

  return (
    <View
      style={[
        looks.field,
        isTyping && looks.focusedField,
        disabled && looks.disabledField,
      ]}
    >
      <Text aria-hidden={true} numberOfLines={1} style={looks.label}>
        {label}
      </Text>

      <TextInput
        accessibilityLabel={label}
        editable={disabled == false}
        inputMode="decimal"
        onBlur={finishTyping}
        onChangeText={setTypedText}
        onFocus={startTyping}
        returnKeyType="done"
        selectTextOnFocus={true}
        style={looks.input}
        submitBehavior="blurAndSubmit"
        value={typedText ?? shownPrice}
      />
    </View>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    field: {
      flex: 1,
      minWidth: 0,
      paddingTop: 8,
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
    },
    focusedField: {
      borderColor: theme.primaryInk,
    },
    disabledField: {
      opacity: theme.disabledOpacity,
    },
    label: {
      paddingHorizontal: theme.fieldPaddingHorizontal,
      color: theme.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    input: {
      width: '100%',
      height: 32,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      paddingTop: 0,
      paddingBottom: 4,
      color: theme.foreground,
      // A smaller size makes an iPhone zoom into the page.
      fontSize: Math.max(16, theme.bodySize),
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
  })

  return looks
}

prepareLooks(describeLooks)
