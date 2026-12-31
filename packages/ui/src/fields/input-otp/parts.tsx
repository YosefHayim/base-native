// How a code field works. How it looks is in input-otp.tsx.
import { type ReactNode, useState } from 'react'
import {
  Animated,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useOwnValue } from '../../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { TextInput } from '../../words-and-labels/text/text'
import { useSpokenLabel } from '../field/words'
import { readShake, readSlotLight, useCodeAnswer } from './answer'
import {
  type CodeFieldShared,
  SharedCodeField,
  useSharedCode,
} from './shared-code'

// React Native's TextInput types omit aria-required. Web still reads it.
declare module 'react-native' {
  interface TextInputProps {
    'aria-required'?: boolean
  }
}

export interface InputOTPProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  maxLength: number
  value?: string
  onChangeText?: (typed: string) => void
  disabled?: boolean
  invalid?: boolean
  success?: boolean
  required?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CodeFieldProps extends InputOTPProps {
  frameStyle: StyleProp<ViewStyle>
  slotsStyle: StyleProp<ViewStyle>
}

// One hidden text field takes the whole code, and the slots show it.
export function CodeField({
  label,
  maxLength,
  value,
  onChangeText,
  disabled = false,
  invalid = false,
  success = false,
  required = false,
  children,
  style,
  entrance,
  frameStyle,
  slotsStyle,
}: CodeFieldProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const spokenLabel = useSpokenLabel(label)
  const [shownCode, changeCode] = useOwnValue(value, '', onChangeText)
  const [isFocused, setIsFocused] = useState(false)
  const rightAnswer = useCodeAnswer({
    isGiven: success,
    milliseconds: 640,
    millisecondsBack: 160,
  })
  const [codesTriedAgain, setCodesTriedAgain] = useState(0)
  const wrongAnswer = useCodeAnswer({
    isGiven: invalid,
    codesTriedAgain,
    milliseconds: 420,
    // Going back slowly would shake the code again.
    millisecondsBack: 0,
  })

  function handleFocus() {
    setIsFocused(true)
  }

  function handleBlur() {
    setIsFocused(false)
  }

  function handleType(typed: string) {
    const nextCode = clipTypedCode(typed, maxLength)
    const isAnotherCode = nextCode != shownCode && nextCode.length == maxLength

    // Pasted over a wrong code, a second wrong one would get no answer.
    if (invalid && isAnotherCode) {
      setCodesTriedAgain(codesTriedAgain + 1)
    }

    changeCode(nextCode)
  }

  const shared: CodeFieldShared = {
    code: shownCode,
    isFocused,
    maxLength,
    isInvalid: invalid,
    isSuccess: success,
    rightAnswer,
    wrongAnswer,
  }

  return (
    <Entrance preset={entrance} style={frameStyle}>
      <SharedCodeField value={shared}>
        <View style={style}>
          <TextInput
            accessibilityLabel={spokenLabel}
            aria-disabled={disabled}
            aria-invalid={invalid}
            aria-required={required}
            autoCapitalize="none"
            autoComplete="one-time-code"
            autoCorrect={false}
            caretHidden={true}
            editable={disabled == false}
            maxLength={maxLength}
            selectionColor={design.transparent}
            spellCheck={false}
            style={styles.hiddenField}
            textContentType="oneTimeCode"
            underlineColorAndroid={design.transparent}
            value={shownCode}
            onBlur={handleBlur}
            onChangeText={handleType}
            onFocus={handleFocus}
          />

          {/* Slots ignore taps so the hidden field behind them can take the code. */}
          <Animated.View
            accessible={false}
            pointerEvents="none"
            style={[slotsStyle, readShake(wrongAnswer)]}
          >
            {children}
          </Animated.View>
        </View>
      </SharedCodeField>
    </Entrance>
  )
}

// What the slot at this place shows.
export function useCodeSlot(index: number) {
  const shared = useSharedCode()
  const character = readSlotCharacter(shared.code, index)
  const caretIndex = readCaretIndex(shared.code, shared.maxLength)
  const isActive = shared.isFocused && index == caretIndex

  return {
    character,
    isActive,
    showsCaret: isActive && character == null,
    isInvalid: shared.isInvalid,
    isSuccess: shared.isSuccess,
    light: readSlotLight(shared.rightAnswer, {
      index,
      slotCount: shared.maxLength,
    }),
  }
}

// Nothing to see: it only takes the typing.
function createStyles(design: Design) {
  const styles = StyleSheet.create({
    hiddenField: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      margin: 0,
      padding: 0,
      borderWidth: 0,
      opacity: 0,
      outlineStyle: 'solid',
      outlineWidth: 0,
      outlineColor: design.transparent,
      color: design.transparent,
      backgroundColor: design.transparent,
    },
  })

  return styles
}

function clipTypedCode(typed: string, maxLength: number): string {
  if (typed.length > maxLength) {
    return typed.slice(0, maxLength)
  }

  return typed
}

function readCaretIndex(code: string, maxLength: number): number {
  if (code.length >= maxLength) {
    return maxLength - 1
  }

  return code.length
}

function readSlotCharacter(code: string, index: number): string | null {
  if (index >= code.length) {
    return null
  }

  return code.slice(index, index + 1)
}

prepareStyles(createStyles)
