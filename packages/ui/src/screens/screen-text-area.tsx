import type { Ref } from 'react'
import { StyleSheet, type TextInputInstance, View } from 'react-native'
import { type Design, drawFocusRing } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Text, TextInput } from '../words-and-labels/text/text'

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
  const styles = useStyles(createStyles)

  const lettersLeft = maxLength - [...text].length
  const isTooLong = lettersLeft < 0

  return (
    <View style={styles.whole}>
      <View style={styles.top}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.count, isTooLong && styles.countTooLong]}>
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
        focusedLook={[
          styles.inputFocused,
          problem != null && styles.inputWrong,
        ]}
        style={[styles.input, problem != null && styles.inputWrong]}
        value={text}
        onChangeText={onChangeText}
      />

      <View accessibilityLiveRegion="polite">
        {problem != null && <Text style={styles.problem}>{problem}</Text>}
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

prepareStyles(createStyles)
