import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type AccessibilityState,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Text, TextInput } from './text'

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
  value: passedCode,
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
  const [keptCode, setKeptCode] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const shownCode = passedCode ?? keptCode
  const isFieldDisabled = disabled
  const isFieldInvalid = invalid
  const isFieldSuccess = success
  const isFieldRequired = required
  const isEditable = isFieldDisabled == false
  const disabledLook = pickDisabledLook(isFieldDisabled, looks)
  const fieldAccess = readFieldAccess(isFieldDisabled, isFieldRequired)

  function handleFocusEvent() {
    setIsFocused(true)
  }

  function handleBlurEvent() {
    setIsFocused(false)
  }

  function handleCodeChangeEvent(typed: string) {
    const nextCode = clipTypedCode(typed, maxLength)

    const isUncontrolled = passedCode == null

    if (isUncontrolled) {
      setKeptCode(nextCode)
    }

    const isChangeMissing = onChangeText == null

    if (isChangeMissing) {
      return
    }

    onChangeText(nextCode)
  }

  const shared: CodeFieldShared = {
    code: shownCode,
    isFocused,
    maxLength,
    isInvalid: isFieldInvalid,
    isSuccess: isFieldSuccess,
  }
  const fieldStyle = [looks.field, disabledLook, style]

  return (
    <Entrance preset={entrance} style={looks.field}>
      <sharedCodeField.Provider value={shared}>
        <View style={fieldStyle}>
          <TextInput
            accessibilityLabel={label}
            accessibilityState={fieldAccess}
            aria-required={isFieldRequired}
            autoCapitalize="none"
            autoComplete="one-time-code"
            autoCorrect={false}
            caretHidden={true}
            editable={isEditable}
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
      </sharedCodeField.Provider>
    </Entrance>
  )
}

export function InputOTPGroup({ children, style }: InputOTPGroupProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.group, style]}>{children}</View>
}

function SlotCharacter({ character }: SlotCharacterProps) {
  const looks = useLooks(describeLooks)
  const isSlotEmpty = character == null

  if (isSlotEmpty) {
    return null
  }

  return <Text style={looks.character}>{character}</Text>
}

function SlotCaret({ isShown }: SlotCaretProps) {
  const looks = useLooks(describeLooks)
  const isCaretHidden = isShown == false

  if (isCaretHidden) {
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
  const shared = useContext(sharedCodeField) ?? throwMissingCodeField()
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

const caretWidth = 1
const caretHeight = 16
const separatorWidth = 8
const slotGap = 4
const separatorHeight = 1
const slotBorderWidth = 1
const successBorderColor = '#16a34a'
const SLOT_RING_OFFSET = 0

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
      borderWidth: slotBorderWidth,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    slotActive: {
      borderColor: design.ring,
      boxShadow: [
        {
          offsetX: SLOT_RING_OFFSET,
          offsetY: SLOT_RING_OFFSET,
          blurRadius: SLOT_RING_OFFSET,
          spreadDistance: design.focusRingWidth,
          color: design.focusRing,
        },
      ],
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
      width: caretWidth,
      height: caretHeight,
      backgroundColor: design.foreground,
    },
    separator: {
      width: separatorWidth,
      height: separatorHeight,
      backgroundColor: design.border,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function clipTypedCode(typed: string, maxLength: number): string {
  const isTooLong = typed.length > maxLength

  if (isTooLong) {
    return typed.slice(0, maxLength)
  }

  return typed
}

function readCaretIndex(code: string, maxLength: number): number {
  const isCodeFull = code.length >= maxLength

  if (isCodeFull) {
    return maxLength - 1
  }

  return code.length
}

function readIsCaretSlot(check: CaretSlotCheck): boolean {
  const isFieldIdle = check.isFocused == false

  if (isFieldIdle) {
    return false
  }

  const caretIndex = readCaretIndex(check.code, check.maxLength)

  return check.index == caretIndex
}

function readSlotCharacter(code: string, index: number): string | null {
  const isPastEnd = index >= code.length

  if (isPastEnd) {
    return null
  }

  return code.slice(index, index + 1)
}

function pickDisabledLook(isDisabled: boolean, looks: Looks) {
  const isFieldDisabled = isDisabled

  if (isFieldDisabled) {
    return looks.disabled
  }

  return null
}

function pickSlotBorder(check: SlotBorderCheck, looks: Looks) {
  const isInvalidBorder = check.isInvalid

  if (isInvalidBorder) {
    return looks.slotInvalid
  }

  const isSuccessBorder = check.isSuccess

  if (isSuccessBorder) {
    return looks.slotSuccess
  }

  const isActive = check.isCaretSlot

  if (isActive) {
    return looks.slotActive
  }

  return null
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

const sharedCodeField = createContext<CodeFieldShared | null>(null)

prepareLooks(describeLooks)
