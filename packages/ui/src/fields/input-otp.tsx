import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type AccessibilityState,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useOwnValue } from '../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text, TextInput } from '../words-and-labels/text'

// React Native's TextInput types omit aria-required. Web still reads it.
declare module 'react-native' {
  interface TextInputProps {
    'aria-required'?: boolean
  }
}

interface CodeFieldShared {
  code: string
  isFocused: boolean
  maxLength: number
  isInvalid: boolean
  isSuccess: boolean
}

type FieldAccess = AccessibilityState & {
  required: boolean
}

interface CaretSlotCheck {
  code: string
  index: number
  isFocused: boolean
  maxLength: number
}

interface InputOTPProps {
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

interface SlotBorderCheck {
  isCaretSlot: boolean
  isInvalid: boolean
  isSuccess: boolean
}

interface InputOTPGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SlotCharacterProps {
  character: string | null
}

interface SlotCaretProps {
  isShown: boolean
}

interface InputOTPSlotProps {
  index: number
  style?: StyleProp<ViewStyle>
}

interface InputOTPSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function InputOTP({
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
}: InputOTPProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const [shownCode, changeCode] = useOwnValue(value, '', onChangeText)
  const [isFocused, setIsFocused] = useState(false)

  const isFieldDisabled = disabled
  const isFieldRequired = required
  const disabledLook = isFieldDisabled && looks.disabled
  const fieldAccess = readFieldAccess(isFieldDisabled, isFieldRequired)

  function handleFocusEvent() {
    setIsFocused(true)
  }

  function handleBlurEvent() {
    setIsFocused(false)
  }

  function handleCodeChangeEvent(typed: string) {
    const nextCode = clipTypedCode(typed, maxLength)

    changeCode(nextCode)
  }

  const shared: CodeFieldShared = {
    code: shownCode,
    isFocused,
    maxLength,
    isInvalid: invalid,
    isSuccess: success,
  }
  const fieldStyle = [looks.field, disabledLook, style]

  return (
    <Entrance preset={entrance} style={looks.field}>
      <SharedCodeField value={shared}>
        <View style={fieldStyle}>
          <TextInput
            accessibilityLabel={label}
            accessibilityState={fieldAccess}
            aria-required={isFieldRequired}
            autoCapitalize="none"
            autoComplete="one-time-code"
            autoCorrect={false}
            caretHidden={true}
            editable={isFieldDisabled == false}
            maxLength={maxLength}
            selectionColor={design.transparent}
            spellCheck={false}
            style={looks.hiddenField}
            textContentType="oneTimeCode"
            underlineColorAndroid={design.transparent}
            value={shownCode}
            onBlur={handleBlurEvent}
            onChangeText={handleCodeChangeEvent}
            onFocus={handleFocusEvent}
          />

          {/* Slots ignore taps so the hidden field behind them can take the code. */}
          <View accessible={false} pointerEvents="none" style={looks.slots}>
            {children}
          </View>
        </View>
      </SharedCodeField>
    </Entrance>
  )
}

export function InputOTPGroup({ children, style }: InputOTPGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

function SlotCharacter({ character }: SlotCharacterProps) {
  const looks = useLooks(describeLooks)

  if (character == null) {
    return null
  }

  return <Text style={looks.character}>{character}</Text>
}

function SlotCaret({ isShown }: SlotCaretProps) {
  const looks = useLooks(describeLooks)

  if (isShown == false) {
    return null
  }

  return (
    <View style={looks.caretFrame}>
      <View style={looks.caret} />
    </View>
  )
}

export function InputOTPSlot({ index, style }: InputOTPSlotProps) {
  const looks = useLooks(describeLooks)
  const shared = useContext(SharedCodeField) ?? throwMissingCodeField()
  const character = readSlotCharacter(shared.code, index)

  const isCaretSlot = readIsCaretSlot({
    code: shared.code,
    index,
    isFocused: shared.isFocused,
    maxLength: shared.maxLength,
  })
  const borderLook = pickSlotBorder(
    {
      isCaretSlot,
      isInvalid: shared.isInvalid,
      isSuccess: shared.isSuccess,
    },
    looks,
  )

  return (
    <View style={[looks.slot, borderLook, style]}>
      <SlotCharacter character={character} />
      <SlotCaret isShown={isCaretSlot && character == null} />
    </View>
  )
}

export function InputOTPSeparator({ style }: InputOTPSeparatorProps) {
  const looks = useLooks(describeLooks)

  return <View accessible={false} style={[looks.separator, style]} />
}

const caretHeight = 16
const separatorWidth = 8
const slotGap = 4
const successBorderColor = '#16a34a'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    field: {
      position: 'relative',
      alignSelf: 'flex-start',
    },
    slots: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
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
    disabled: {
      opacity: design.disabledOpacity,
    },
    group: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: slotGap,
    },
    slot: {
      position: 'relative',
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    slotActive: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    slotInvalid: {
      borderColor: design.destructive,
    },
    slotSuccess: {
      borderColor: successBorderColor,
    },
    character: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    caretFrame: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    caret: {
      width: 1,
      height: caretHeight,
      backgroundColor: design.foreground,
    },
    separator: {
      width: separatorWidth,
      height: 1,
      backgroundColor: design.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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

function readIsCaretSlot(check: CaretSlotCheck): boolean {
  if (check.isFocused == false) {
    return false
  }

  const caretIndex = readCaretIndex(check.code, check.maxLength)

  return check.index == caretIndex
}

function readSlotCharacter(code: string, index: number): string | null {
  if (index >= code.length) {
    return null
  }

  return code.slice(index, index + 1)
}

function pickSlotBorder(check: SlotBorderCheck, looks: Looks) {
  return [
    check.isCaretSlot && looks.slotActive,
    check.isSuccess && looks.slotSuccess,
    check.isInvalid && looks.slotInvalid,
  ]
}

function readFieldAccess(
  isDisabled: boolean,
  isRequired: boolean,
): FieldAccess {
  return {
    disabled: isDisabled,
    required: isRequired,
  }
}

function throwMissingCodeField(): never {
  throw new Error('InputOTPSlot must sit inside InputOTP')
}

const SharedCodeField = createContext<CodeFieldShared | null>(null)

prepareLooks(describeLooks)
