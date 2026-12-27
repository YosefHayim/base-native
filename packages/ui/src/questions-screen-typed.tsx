import { type Ref, useState } from 'react'
import {
  Pressable,
  StyleSheet,
  type TextInputInstance,
  View,
} from 'react-native'
import { Icon } from './icon'
import {
  keepInRange,
  type NumberQuestion,
  readTypedNumber,
  type TextQuestion,
} from './questions-screen-rules'
import { TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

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
  const theme = useTheme()
  const looks = useLooks(describeLooks)
  const [isFocused, setIsFocused] = useState(false)

  return (
    <TextInput
      accessibilityLabel={question.title}
      aria-invalid={isWrong}
      autoComplete={question.autoComplete ?? 'off'}
      autoFocus={autoFocus}
      editable={disabled == false}
      placeholder={question.example}
      placeholderTextColor={theme.mutedForeground}
      ref={ref}
      returnKeyType="next"
      style={[
        looks.typed,
        isFocused && looks.focusedTyped,
        isWrong && looks.wrongTyped,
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
  const looks = useLooks(describeLooks)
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
    <View style={looks.number}>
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
        style={looks.numberTyped}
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
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={function pickRoundLook({ pressed }) {
        return [
          looks.round,
          pressed && looks.roundPressed,
          disabled && looks.roundClosed,
        ]
      }}
      onPress={onPress}
    >
      <Icon color={theme.foreground} height={24} name={sign} width={24} />
    </Pressable>
  )
}

const ROUND_SIDE = 60

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    typed: {
      minHeight: 56,
      paddingVertical: 10,
      borderBottomWidth: 1.5,
      borderColor: theme.input,
      color: theme.foreground,
      fontSize: 24,
      fontWeight: '600',
      letterSpacing: -0.4,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    focusedTyped: {
      borderColor: theme.foreground,
    },
    wrongTyped: {
      borderColor: theme.destructive,
    },
    number: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 12,
    },
    numberTyped: {
      flex: 1,
      minWidth: 0,
      color: theme.foreground,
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
      borderColor: theme.border,
      borderRadius: ROUND_SIDE / 2,
      backgroundColor: theme.background,
    },
    roundPressed: {
      backgroundColor: theme.secondary,
    },
    roundClosed: {
      opacity: 0.35,
    },
  })

  return looks
}

prepareLooks(describeLooks)
