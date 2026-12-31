import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { type Design, drawFocusRing } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { type PriceHandle, readTypedPrice } from './rules'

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
  const styles = useStyles(createStyles)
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
        styles.field,
        isTyping && styles.focusedField,
        disabled && styles.disabledField,
      ]}
    >
      <Text aria-hidden={true} numberOfLines={1} style={styles.label}>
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
        style={styles.input}
        submitBehavior="blurAndSubmit"
        value={typedText ?? shownPrice}
      />
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    field: {
      flex: 1,
      minWidth: 0,
      paddingTop: 8,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    focusedField: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    disabledField: {
      opacity: design.disabledOpacity,
    },
    label: {
      paddingHorizontal: design.fieldPaddingHorizontal,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    input: {
      width: '100%',
      height: 32,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingTop: 0,
      paddingBottom: 4,
      color: design.foreground,
      // A smaller size makes an iPhone zoom into the page.
      fontSize: Math.max(16, design.bodySize),
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
  })

  return styles
}

prepareStyles(createStyles)
