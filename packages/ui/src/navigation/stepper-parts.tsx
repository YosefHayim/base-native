import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Animated,
  type KeyboardTypeOptions,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useFadeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  MovingNumber,
  type NumberEffect,
  useNumberEffect,
} from '../motion/moving-number'
import { Text, TextInput } from '../words-and-labels/text'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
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

const MOST_AMOUNT = 10
const DEFAULT_AMOUNT = 1
const AMOUNT_DIGIT_WIDTH = 10
const SHORTEST_AMOUNT_LENGTH = 2
const AMOUNT_DIP_OPACITY = 0.45
const AMOUNT_DIP_MILLISECONDS = 80
const AMOUNT_RISE_MILLISECONDS = 120

export interface StepperProps {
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

type StepDirection = 'up' | 'down'

interface AmountStep {
  amount: number
  direction: StepDirection
  leastAmount: number
  mostAmount: number
  amountStep: number
}

function useStepper({
  value,
  defaultValue,
  min = 0,
  max = MOST_AMOUNT,
  step = 1,
  disabled: isDisabled = false,
  onValueChange,
  numberEffect: passedNumberEffect,
  words: passedWords,
}: StepperProps) {
  const numberEffect = useNumberEffect(passedNumberEffect)
  const words = useWords('stepper', englishWords, passedWords)

  function readStartingAmount() {
    if (defaultValue == null) {
      return clampStepperAmount(DEFAULT_AMOUNT, min, max, step)
    }

    return clampStepperAmount(defaultValue, min, max, step)
  }

  const [currentAmount, setCurrentAmount] = useOwnValue(
    value,
    readStartingAmount,
    onValueChange,
  )
  const shownAmount = clampStepperAmount(currentAmount, min, max, step)
  const [typedAmount, setTypedAmount] = useState<string | null>(null)
  const [isAmountFocused, setIsAmountFocused] = useState(false)
  const amountOpacity = useAnimatedValue(1)
  const fadeScale = useFadeScale()

  function readDraftAmount(): number | null {
    if (typedAmount == null) {
      return null
    }

    return readTypedStepperAmount(typedAmount)
  }

  function readBoundAmount(): number {
    const draftAmount = readDraftAmount()

    if (draftAmount == null) {
      return shownAmount
    }

    return draftAmount
  }

  function readWorkingAmount(): number {
    const draftAmount = readDraftAmount()

    if (draftAmount == null) {
      return shownAmount
    }

    return clampStepperAmount(draftAmount, min, max, step)
  }

  const boundAmount = readBoundAmount()
  const isAtLeast = boundAmount <= min
  const isAtMost = boundAmount >= max

  // A field can't move its digits, so the number is drawn on top of it until a
  // person types.
  const isNumberMoving = numberEffect != 'none' && isAmountFocused == false

  function changeAmount(nextAmount: number) {
    if (nextAmount == shownAmount) {
      return
    }

    setCurrentAmount(nextAmount)
  }

  function moveAmount(direction: StepDirection): boolean {
    const steppedAmount = readNextAmount({
      amount: readWorkingAmount(),
      direction,
      leastAmount: min,
      mostAmount: max,
      amountStep: step,
    })

    setTypedAmount(null)

    if (steppedAmount == shownAmount) {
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

  function pressStep(direction: StepDirection) {
    const hasMoved = moveAmount(direction)

    if (hasMoved == false) {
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

    if (draftAmount == null) {
      return
    }

    const nextAmount = clampStepperAmount(draftAmount, min, max, step)

    changeAmount(nextAmount)
  }

  function readAmountLabel(): string {
    if (typedAmount != null) {
      return typedAmount
    }

    return String(shownAmount)
  }

  return {
    words,
    numberEffect,
    isDisabled,
    isAtLeast,
    isAtMost,
    isAmountFocused,
    isNumberMoving,
    amountLabel: readAmountLabel(),
    amountKeyboard: readAmountKeyboard(min, step),
    amountOpacity,
    pressStep,
    setTypedAmount,
    handleFocusAmount,
    handleBlurAmount,
  }
}

const StepperContext = createContext<ReturnType<typeof useStepper> | null>(null)

function useStepperParts() {
  const stepper = useContext(StepperContext)

  if (stepper == null) {
    throw new Error('The parts of a Stepper belong inside a Stepper.')
  }

  return stepper
}

interface StepperBoxProps extends StepperProps {
  children: ReactNode
  frameStyle: StyleProp<ViewStyle>
  focusedFrameStyle: StyleProp<ViewStyle>
  disabledFrameStyle: StyleProp<ViewStyle>
}

export function StepperBox({
  children,
  frameStyle,
  focusedFrameStyle,
  disabledFrameStyle,
  style,
  entrance,
  ...settings
}: StepperBoxProps) {
  const stepper = useStepper(settings)

  function pickFrameLook() {
    if (stepper.isDisabled) {
      return [frameStyle, disabledFrameStyle]
    }

    if (stepper.isAmountFocused) {
      return [frameStyle, focusedFrameStyle]
    }

    return frameStyle
  }

  return (
    <StepperContext.Provider value={stepper}>
      <Entrance preset={entrance} style={style}>
        <View style={pickFrameLook()}>{children}</View>
      </Entrance>
    </StepperContext.Provider>
  )
}

interface StepperButtonProps {
  direction: StepDirection
  mark: string
  plateStyle: StyleProp<ViewStyle>
  pressedPlateStyle: StyleProp<ViewStyle>
  limitPlateStyle: StyleProp<ViewStyle>
  markStyle: StyleProp<TextStyle>
  limitMarkStyle: StyleProp<TextStyle>
}

export function StepperButton({
  direction,
  mark,
  plateStyle,
  pressedPlateStyle,
  limitPlateStyle,
  markStyle,
  limitMarkStyle,
}: StepperButtonProps) {
  const stepper = useStepperParts()
  let spokenLabel = stepper.words.increase
  let isAtLimit = stepper.isAtMost

  if (direction == 'down') {
    spokenLabel = stepper.words.decrease
    isAtLimit = stepper.isAtLeast
  }

  const isBlocked = stepper.isDisabled || isAtLimit

  function pickPlateLook({ pressed }: { pressed: boolean }) {
    if (isAtLimit) {
      return [plateStyle, limitPlateStyle]
    }

    if (pressed) {
      return [plateStyle, pressedPlateStyle]
    }

    return plateStyle
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      aria-disabled={isBlocked}
      disabled={isBlocked}
      style={pickPlateLook}
      onPress={function takeStep() {
        if (isBlocked) {
          return
        }

        stepper.pressStep(direction)
      }}
    >
      <Text style={[markStyle, isAtLimit && limitMarkStyle]}>{mark}</Text>
    </Pressable>
  )
}

interface StepperAmountProps {
  // The field is this wide for two digits, and grows with each one more.
  narrowestWidth: number
  style: StyleProp<TextStyle>
  focusedStyle: StyleProp<TextStyle>
  hiddenStyle: StyleProp<TextStyle>
  movingPlaceStyle: StyleProp<ViewStyle>
  movingNumberStyle: TextStyle
}

export function StepperAmount({
  narrowestWidth,
  style,
  focusedStyle,
  hiddenStyle,
  movingPlaceStyle,
  movingNumberStyle,
}: StepperAmountProps) {
  const stepper = useStepperParts()
  const extraDigits = Math.max(
    stepper.amountLabel.length - SHORTEST_AMOUNT_LENGTH,
    0,
  )
  const width = narrowestWidth + extraDigits * AMOUNT_DIGIT_WIDTH
  const fieldLook = [style, { width }]

  function pickAmountLook() {
    if (stepper.isAmountFocused) {
      return [fieldLook, focusedStyle]
    }

    if (stepper.isNumberMoving) {
      return [fieldLook, hiddenStyle]
    }

    return fieldLook
  }

  return (
    <Animated.View style={{ opacity: stepper.amountOpacity }}>
      <TextInput
        accessibilityLabel={stepper.words.amount}
        aria-disabled={stepper.isDisabled}
        editable={stepper.isDisabled == false}
        keyboardType={stepper.amountKeyboard}
        returnKeyType="done"
        style={pickAmountLook()}
        underlineColorAndroid="transparent"
        value={stepper.amountLabel}
        onBlur={stepper.handleBlurAmount}
        onChangeText={stepper.setTypedAmount}
        onFocus={stepper.handleFocusAmount}
      />

      {stepper.isNumberMoving && (
        <View aria-hidden pointerEvents="none" style={movingPlaceStyle}>
          <MovingNumber effect={stepper.numberEffect} style={movingNumberStyle}>
            {stepper.amountLabel}
          </MovingNumber>
        </View>
      )}
    </Animated.View>
  )
}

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

  if (leastAmount > mostAmount) {
    throw new Error('Stepper least amount is above the most amount.')
  }

  if (Number.isFinite(amountStep) == false) {
    throw new Error('Stepper amount step is not a finite number.')
  }

  if (amountStep < 0) {
    throw new Error('Stepper amount step is below zero.')
  }

  if (Number.isFinite(candidate) == false) {
    return leastAmount
  }

  if (candidate < leastAmount) {
    return leastAmount
  }

  // The highest number need not be on a step, so it never snaps away from itself.
  if (candidate >= mostAmount) {
    return mostAmount
  }

  if (amountStep == 0) {
    return candidate
  }

  const stepsFromLeast = Math.round((candidate - leastAmount) / amountStep)
  const snappedAmount = leastAmount + stepsFromLeast * amountStep

  if (snappedAmount > mostAmount) {
    return mostAmount
  }

  if (snappedAmount < leastAmount) {
    return leastAmount
  }

  // Adding up steps such as 0.1 leaves a tiny rest that would be shown.
  return Number(snappedAmount.toFixed(10))
}

function readTypedStepperAmount(typedAmount: string): number | null {
  const trimmedAmount = typedAmount.trim()

  if (trimmedAmount == '') {
    return null
  }

  const amount = Number(trimmedAmount)

  if (Number.isFinite(amount) == false) {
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
