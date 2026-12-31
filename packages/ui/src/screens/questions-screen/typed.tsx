import { type Ref, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Icon } from '../../icons/icon/icon'
import { TextInput } from '../../words-and-labels/text/text'
import {
  keepInRange,
  type NumberQuestion,
  readTypedNumber,
  type TextQuestion,
} from './rules'

interface TextAnswerProps {
  question: TextQuestion
  typed: string
  autoFocus: boolean
  isWrong: boolean
  disabled: boolean
  ref: Ref<TextInputInstance>
  onType: (typed: string) => void
  onSend: () => void
}

// The title above is its label, so the words stand alone on a line.
export function TextAnswer({
  question,
  typed,
  autoFocus,
  isWrong,
  disabled,
  ref,
  onType,
  onSend,
}: TextAnswerProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [isFocused, setIsFocused] = useState(false)

  return (
    <TextInput
      accessibilityLabel={question.title}
      aria-invalid={isWrong}
      autoComplete={question.autoComplete ?? 'off'}
      autoFocus={autoFocus}
      editable={disabled == false}
      placeholder={question.example}
      placeholderTextColor={design.mutedForeground}
      ref={ref}
      returnKeyType="next"
      style={[
        styles.typed,
        isFocused && styles.focusedTyped,
        isWrong && styles.wrongTyped,
      ]}
      submitBehavior="submit"
      value={typed}
      onBlur={function leave() {
        setIsFocused(false)
      }}
      onChangeText={onType}
      onFocus={function enter() {
        setIsFocused(true)
      }}
      onSubmitEditing={onSend}
    />
  )
}

interface NumberAnswerProps {
  question: NumberQuestion
  number: number | null
  lessLabel: string
  moreLabel: string
  disabled: boolean
  ref: Ref<TextInputInstance>
  onChange: (number: number | null) => void
  onSend: () => void
}

// Press for a few, type for many.
export function NumberAnswer({
  question,
  number,
  lessLabel,
  moreLabel,
  disabled,
  ref,
  onChange,
  onSend,
}: NumberAnswerProps) {
  const styles = useStyles(createStyles)
  const { smallest = 0, largest = 9999 } = question
  const shownNumber = number ?? smallest
  let typed = ''

  if (number != null) {
    typed = String(number)
  }

  function addToNumber(added: number) {
    onChange(keepInRange(shownNumber + added, question))
  }

  return (
    <View style={styles.number}>
      <RoundButton
        disabled={disabled || shownNumber <= smallest}
        label={lessLabel}
        sign="minus"
        onPress={function takeOne() {
          addToNumber(-1)
        }}
      />

      <TextInput
        accessibilityLabel={question.title}
        editable={disabled == false}
        inputMode="numeric"
        maxLength={String(largest).length}
        ref={ref}
        returnKeyType="done"
        selectTextOnFocus
        focusedLook={styles.focusedNumber}
        style={styles.numberTyped}
        value={typed}
        onChangeText={function typeNumber(nextTyped) {
          onChange(readTypedNumber(nextTyped))
        }}
        onSubmitEditing={onSend}
      />

      <RoundButton
        disabled={disabled || shownNumber >= largest}
        label={moreLabel}
        sign="plus"
        onPress={function addOne() {
          addToNumber(1)
        }}
      />
    </View>
  )
}

interface RoundButtonProps {
  label: string
  sign: 'plus' | 'minus'
  disabled: boolean
  onPress: () => void
}

function RoundButton({ label, sign, disabled, onPress }: RoundButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      style={function pickRoundLook({ pressed }) {
        return [
          styles.round,
          pressed && styles.roundPressed,
          disabled && styles.roundClosed,
        ]
      }}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={sign} width={24} />
    </Pressable>
  )
}

const ROUND_SIDE = 60

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    typed: {
      minHeight: 56,
      paddingVertical: 10,
      borderBottomWidth: 1.5,
      borderColor: design.input,
      color: design.foreground,
      fontSize: 24,
      fontWeight: '600',
      letterSpacing: -0.4,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    // One line under large words: it gets thicker, also when it is red.
    focusedTyped: {
      paddingBottom: 9,
      borderBottomWidth: 2.5,
      borderColor: design.foreground,
    },
    wrongTyped: {
      borderColor: design.destructive,
    },
    number: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
    },
    focusedNumber: {
      borderColor: design.foreground,
    },
    numberTyped: {
      borderBottomWidth: 2.5,
      borderColor: design.transparent,
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: 76,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      letterSpacing: -3,
      textAlign: 'center',
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    round: {
      width: ROUND_SIDE,
      height: ROUND_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: ROUND_SIDE / 2,
      backgroundColor: design.background,
    },
    roundPressed: {
      backgroundColor: design.secondary,
    },
    roundClosed: {
      opacity: 0.35,
    },
  })

  return styles
}

prepareStyles(createStyles)
