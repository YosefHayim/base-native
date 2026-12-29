import { useState } from 'react'
import {
  Animated,
  type KeyboardTypeOptions,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import type { SomeWords } from './language'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from './moving-number'
import { Text, TextInput } from './text'
import { useFadeScale } from './use-reduced-motion'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    stepper: StepperWords
  }
}

interface StepperWords {
  decrease: string
  increase: string
  amount: string
}

const englishWords = {
  // Only heard, with a screen reader.
  decrease: 'Decrease',
  increase: 'Increase',
  amount: 'Amount',
}

const LEAST_AMOUNT = 0
const MOST_AMOUNT = 10
const AMOUNT_STEP = 1
const DEFAULT_AMOUNT = 1
const MINUS_MARK = '−'
const PLUS_MARK = '+'
const AMOUNT_FIELD_MIN_WIDTH = 48
const AMOUNT_DIGIT_WIDTH = 10
const SHORTEST_AMOUNT_LENGTH = 2
const AMOUNT_DIP_OPACITY = 0.45
const AMOUNT_DIP_MILLISECONDS = 80
const AMOUNT_RISE_MILLISECONDS = 120
const PRESSED_SCALE = 0.92
const MARK_SIZE = 20
const MARK_LINE_HEIGHT = 22

interface StepperProps {
  value?: number
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onValueChange?: (nextAmount: number) => void
  numberEffect?: NumberEffect
  words?: SomeWords<StepperWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface StepperFace {
  pressed: boolean
}

interface AmountStep {
  amount: number
  direction: 'up' | 'down'
  leastAmount: number
  mostAmount: number
  amountStep: number
}

export function Stepper({
  value,
  defaultValue,
  min = LEAST_AMOUNT,
  max = MOST_AMOUNT,
  step = AMOUNT_STEP,
  disabled: isDisabled = false,
  onValueChange,
  numberEffect: ownNumberEffect,
  words: ownWords,
  style,
  entrance,
}: StepperProps) {
  const looks = useLooks(describeLooks)
  const numberEffect = useNumberEffect(ownNumberEffect)
  const words = useWords('stepper', englishWords, ownWords)

  function createHeldAmount() {
    const isDefaultMissing = defaultValue == null

    if (isDefaultMissing) {
      return clampStepperAmount(DEFAULT_AMOUNT, min, max, step)
    }

    return clampStepperAmount(defaultValue, min, max, step)
  }

  function createAmountOpacity() {
    return new Animated.Value(1)
  }

  const [heldAmount, setHeldAmount] = useState(createHeldAmount)
  const [typedAmount, setTypedAmount] = useState<string | null>(null)
  const [isAmountFocused, setIsAmountFocused] = useState(false)
  const [amountOpacity] = useState(createAmountOpacity)
  const fadeScale = useFadeScale()

  function readDraftAmount(): number | null {
    const isEditing = typedAmount != null

    if (isEditing == false) {
      return null
    }

    return readTypedStepperAmount(typedAmount)
  }

  function readShownAmount(): number {
    const isControlled = value != null

    if (isControlled) {
      return clampStepperAmount(value, min, max, step)
    }

    return clampStepperAmount(heldAmount, min, max, step)
  }

  const shownAmount = readShownAmount()

  function readBoundAmount(): number {
    const draftAmount = readDraftAmount()
    const isDraftMissing = draftAmount == null

    if (isDraftMissing) {
      return shownAmount
    }

    return draftAmount
  }

  function readWorkingAmount(): number {
    const draftAmount = readDraftAmount()
    const isDraftMissing = draftAmount == null

    if (isDraftMissing) {
      return shownAmount
    }

    return clampStepperAmount(draftAmount, min, max, step)
  }

  const boundAmount = readBoundAmount()
  const workingAmount = readWorkingAmount()
  const isAtLeastAmount = boundAmount <= min
  const isAtMostAmount = boundAmount >= max
  const isMinusQuiet = isAtLeastAmount
  const isPlusQuiet = isAtMostAmount
  const isDecreaseBlocked = isDisabled || isMinusQuiet
  const isIncreaseBlocked = isDisabled || isPlusQuiet
  const isAmountEditable = isDisabled == false

  // A field can't move its digits, so the number is drawn on top of it until a
  // person types.
  const isNumberMoving = numberEffect != 'none' && isAmountFocused == false

  function changeAmount(nextAmount: number) {
    const isSameAmount = nextAmount == shownAmount

    if (isSameAmount) {
      return
    }

    const isControlled = value != null

    if (isControlled == false) {
      setHeldAmount(nextAmount)
    }

    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(nextAmount)
  }

  function moveAmount(direction: AmountStep['direction']): boolean {
    const steppedAmount = readNextAmount({
      amount: workingAmount,
      direction,
      leastAmount: min,
      mostAmount: max,
      amountStep: step,
    })

    setTypedAmount(null)

    const isSameAmount = steppedAmount == shownAmount

    if (isSameAmount) {
      return false
    }

    changeAmount(steppedAmount)

    return true
  }

  function playAmountChange() {
    if (isNumberMoving) {
      return
    }

    amountOpacity.stopAnimation()

    const isNativeDriver = canUseNativeDriver()
    const dip = Animated.timing(amountOpacity, {
      toValue: AMOUNT_DIP_OPACITY,
      duration: AMOUNT_DIP_MILLISECONDS * fadeScale,
      useNativeDriver: isNativeDriver,
    })
    const rise = Animated.timing(amountOpacity, {
      toValue: 1,
      duration: AMOUNT_RISE_MILLISECONDS * fadeScale,
      useNativeDriver: isNativeDriver,
    })
    const motion = Animated.sequence([dip, rise])

    motion.start()
  }

  function handleDecreaseAmount() {
    if (isDecreaseBlocked) {
      return
    }

    const hasDecreased = moveAmount('down')

    if (hasDecreased == false) {
      return
    }

    playAmountChange()
  }

  function handleIncreaseAmount() {
    if (isIncreaseBlocked) {
      return
    }

    const hasIncreased = moveAmount('up')

    if (hasIncreased == false) {
      return
    }

    playAmountChange()
  }

  function handleFocusAmount() {
    setIsAmountFocused(true)
  }

  function handleBlurAmount() {
    setIsAmountFocused(false)

    const draftAmount = readDraftAmount()

    setTypedAmount(null)

    const isDraftMissing = draftAmount == null

    if (isDraftMissing) {
      return
    }

    const nextAmount = clampStepperAmount(draftAmount, min, max, step)

    changeAmount(nextAmount)
  }

  function pickFrameLook() {
    const isFrameDisabled = isDisabled

    if (isFrameDisabled) {
      return [looks.frame, looks.disabled]
    }

    const isFocused = isAmountFocused

    if (isFocused) {
      return [looks.frame, looks.frameFocused]
    }

    return looks.frame
  }

  function pickAmountLook() {
    const isFocused = isAmountFocused

    if (isFocused) {
      return [amountFieldLook, looks.amountFocused]
    }

    if (isNumberMoving) {
      return [amountFieldLook, looks.hiddenAmount]
    }

    return amountFieldLook
  }

  function pickMinusPlate({ pressed }: StepperFace) {
    const isQuiet = isMinusQuiet

    if (isQuiet) {
      return [looks.markPlate, looks.markPlateAtLimit]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.markPlate, looks.markPlatePressed]
    }

    return looks.markPlate
  }

  function pickPlusPlate({ pressed }: StepperFace) {
    const isQuiet = isPlusQuiet

    if (isQuiet) {
      return [looks.markPlate, looks.markPlateAtLimit]
    }

    const isPressed = pressed

    if (isPressed) {
      return [looks.markPlate, looks.markPlatePressed]
    }

    return looks.markPlate
  }

  function pickMinusMark() {
    const isQuiet = isMinusQuiet

    if (isQuiet) {
      return [looks.mark, looks.quietMark]
    }

    return looks.mark
  }

  function pickPlusMark() {
    const isQuiet = isPlusQuiet

    if (isQuiet) {
      return [looks.mark, looks.quietMark]
    }

    return looks.mark
  }

  function readAmountLabel(): string {
    const isEditing = typedAmount != null

    if (isEditing) {
      return typedAmount
    }

    return String(shownAmount)
  }

  const frameLook = pickFrameLook()
  const minusMarkLook = pickMinusMark()
  const plusMarkLook = pickPlusMark()
  const amountLabel = readAmountLabel()
  const amountFieldLook = readAmountFieldLook(amountLabel, looks)
  const amountKeyboard = readAmountKeyboard(min, step)
  const amountMotion = { opacity: amountOpacity }

  return (
    <Entrance preset={entrance} style={style}>
      <View style={frameLook}>
        <Pressable
          accessibilityLabel={words.decrease}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDecreaseBlocked }}
          disabled={isDecreaseBlocked}
          style={pickMinusPlate}
          onPress={handleDecreaseAmount}
        >
          <Text style={minusMarkLook}>{MINUS_MARK}</Text>
        </Pressable>

        <Animated.View style={amountMotion}>
          <TextInput
            accessibilityLabel={words.amount}
            accessibilityState={{ disabled: isDisabled }}
            editable={isAmountEditable}
            keyboardType={amountKeyboard}
            returnKeyType="done"
            style={pickAmountLook()}
            underlineColorAndroid="transparent"
            value={amountLabel}
            onBlur={handleBlurAmount}
            onChangeText={setTypedAmount}
            onFocus={handleFocusAmount}
          />

          {isNumberMoving && (
            <View aria-hidden pointerEvents="none" style={looks.movingAmount}>
              <MovingNumber effect={numberEffect} style={looks.movingNumber}>
                {amountLabel}
              </MovingNumber>
            </View>
          )}
        </Animated.View>

        <Pressable
          accessibilityLabel={words.increase}
          accessibilityRole="button"
          accessibilityState={{ disabled: isIncreaseBlocked }}
          disabled={isIncreaseBlocked}
          style={pickPlusPlate}
          onPress={handleIncreaseAmount}
        >
          <Text style={plusMarkLook}>{PLUS_MARK}</Text>
        </Pressable>
      </View>
    </Entrance>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: design.captionGap,
    },
    frameFocused: {
      borderColor: design.focusRing,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    markPlate: {
      width: design.controlHeight,
      height: design.controlHeight,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.controlHeight / 2,
      borderWidth: 1,
      borderColor: design.secondaryPressed,
      backgroundColor: design.secondary,
    },
    markPlatePressed: {
      backgroundColor: design.secondaryPressed,
      transform: [{ scale: PRESSED_SCALE }],
    },
    markPlateAtLimit: {
      borderColor: design.border,
      backgroundColor: design.transparent,
    },
    mark: {
      color: design.foreground,
      fontSize: MARK_SIZE,
      lineHeight: MARK_LINE_HEIGHT,
      fontWeight: '500',
    },
    quietMark: {
      color: design.mutedForeground,
      opacity: design.disabledOpacity,
    },
    amountField: {
      minWidth: AMOUNT_FIELD_MIN_WIDTH,
      height: design.controlHeight,
      margin: 0,
      paddingVertical: 0,
      paddingHorizontal: design.buttonPaddingExtraSmall,
      borderWidth: 0,
      backgroundColor: design.transparent,
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
      textAlignVertical: 'center',
      outlineStyle: 'solid',
      outlineWidth: 0,
      outlineColor: design.transparent,
    },
    hiddenAmount: {
      color: design.transparent,
    },
    movingAmount: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    movingNumber: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontVariant: ['tabular-nums'],
    },
    amountFocused: {
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

// From a number between two steps, such as a highest number, this is the nearest
// step in that direction.
export function readNextAmount({
  amount,
  direction,
  leastAmount,
  mostAmount,
  amountStep,
}: AmountStep): number {
  if (amountStep == 0) {
    return amount
  }

  // The rest of a small step such as 0.1 must not count as part of a step.
  const stepsFromLeast = Number(
    ((amount - leastAmount) / amountStep).toFixed(6),
  )

  let nextSteps = Math.floor(stepsFromLeast) + 1

  if (direction == 'down') {
    nextSteps = Math.ceil(stepsFromLeast) - 1
  }

  const nextAmount = leastAmount + nextSteps * amountStep

  return clampStepperAmount(nextAmount, leastAmount, mostAmount, amountStep)
}

export function clampStepperAmount(
  candidate: number,
  leastAmount: number,
  mostAmount: number,
  amountStep: number,
): number {
  const isLeastKnown = Number.isFinite(leastAmount)
  const isMostKnown = Number.isFinite(mostAmount)

  if (isLeastKnown == false || isMostKnown == false) {
    throw new Error('Stepper least and most amounts must be finite numbers.')
  }

  const isRangeFlipped = leastAmount > mostAmount

  if (isRangeFlipped) {
    throw new Error('Stepper least amount is above the most amount.')
  }

  const isStepKnown = Number.isFinite(amountStep)

  if (isStepKnown == false) {
    throw new Error('Stepper amount step is not a finite number.')
  }

  const isStepNegative = amountStep < 0

  if (isStepNegative) {
    throw new Error('Stepper amount step is below zero.')
  }

  const isCandidateKnown = Number.isFinite(candidate)

  if (isCandidateKnown == false) {
    return leastAmount
  }

  const isBelowLeast = candidate < leastAmount

  if (isBelowLeast) {
    return leastAmount
  }

  // The highest number need not be on a step, so it never snaps away from itself.
  const isAtOrAboveMost = candidate >= mostAmount

  if (isAtOrAboveMost) {
    return mostAmount
  }

  const isStepFlat = amountStep == 0

  if (isStepFlat) {
    return candidate
  }

  const stepsFromLeast = Math.round((candidate - leastAmount) / amountStep)
  const snappedAmount = leastAmount + stepsFromLeast * amountStep
  const isSnappedAboveMost = snappedAmount > mostAmount

  if (isSnappedAboveMost) {
    return mostAmount
  }

  const isSnappedBelowLeast = snappedAmount < leastAmount

  if (isSnappedBelowLeast) {
    return leastAmount
  }

  // Adding up steps such as 0.1 leaves a tiny rest that would be shown.
  return Number(snappedAmount.toFixed(10))
}

function readTypedStepperAmount(typedAmount: string): number | null {
  const trimmedAmount = typedAmount.trim()
  const isEmpty = trimmedAmount == ''

  if (isEmpty) {
    return null
  }

  const amount = Number(trimmedAmount)
  const isKnown = Number.isFinite(amount)

  if (isKnown == false) {
    return null
  }

  return amount
}

function readAmountKeyboard(
  leastAmount: number,
  amountStep: number,
): KeyboardTypeOptions {
  const canBeNegative = leastAmount < 0

  if (canBeNegative) {
    return 'numbers-and-punctuation'
  }

  const isWholeStep = amountStep % 1 == 0

  if (isWholeStep) {
    return 'number-pad'
  }

  return 'decimal-pad'
}

function readAmountFieldLook(amountLabel: string, looks: Looks) {
  const amountFieldWidth = readAmountFieldWidth(amountLabel)

  return [looks.amountField, { width: amountFieldWidth }]
}

function readAmountFieldWidth(amountLabel: string): number {
  const isShort = amountLabel.length <= SHORTEST_AMOUNT_LENGTH

  if (isShort) {
    return AMOUNT_FIELD_MIN_WIDTH
  }

  const extraDigits = amountLabel.length - SHORTEST_AMOUNT_LENGTH

  return AMOUNT_FIELD_MIN_WIDTH + extraDigits * AMOUNT_DIGIT_WIDTH
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
}

prepareLooks(describeLooks)
