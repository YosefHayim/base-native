import { type Ref, useState } from 'react'
import { StyleSheet, type TextInputInstance, View } from 'react-native'
import { type Design, drawFocusRing } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Text, TextInput } from './text'

interface ScreenTextAreaProps {
  label: string
  text: string
  placeholder?: string
  maxLength: number
  // Says how many letters are left, or how many are too many.
  writeCount: (lettersLeft: number) => string
  problem?: string | null
  ref?: Ref<TextInputInstance>
  onChangeText: (text: string) => void
}

// A field for a few sentences. It never cuts off what someone pastes: it says
// how much is too much, so they choose what to leave out.
export function ScreenTextArea({
  label,
  text,
  placeholder,
  maxLength,
  writeCount,
  problem,
  ref,
  onChangeText,
}: ScreenTextAreaProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const [isFocused, setIsFocused] = useState(false)

  const lettersLeft = maxLength - [...text].length
  const isTooLong = lettersLeft < 0

  function enter() {
    setIsFocused(true)
  }

  function leave() {
    setIsFocused(false)
  }

  return (
    <View style={looks.whole}>
      <View style={looks.top}>
        <Text style={looks.label}>{label}</Text>
        <Text style={[looks.count, isTooLong && looks.countTooLong]}>
          {writeCount(lettersLeft)}
        </Text>
      </View>

      <TextInput
        accessibilityLabel={label}
        aria-invalid={problem != null}
        multiline={true}
        numberOfLines={3}
        placeholder={placeholder}
        placeholderTextColor={design.mutedForeground}
        ref={ref}
        style={[
          looks.input,
          isFocused && looks.inputFocused,
          problem != null && looks.inputWrong,
        ]}
        value={text}
        onBlur={leave}
        onChangeText={onChangeText}
        onFocus={enter}
      />

      <View accessibilityLiveRegion="polite">
        {problem != null && <Text style={looks.problem}>{problem}</Text>}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    whole: {
      gap: 8,
    },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
    },
    count: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
    },
    countTooLong: {
      color: design.destructiveInk,
    },
    input: {
      minHeight: 100,
      paddingHorizontal: 16,
      paddingVertical: 13,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      color: design.foreground,
      // A smaller size makes Safari on iPhone zoom into the field.
      fontSize: 16,
      lineHeight: 23,
      outlineStyle: 'solid',
      outlineWidth: 0,
      textAlignVertical: 'top',
    },
    inputFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    inputWrong: {
      borderColor: design.destructive,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
