// How a questionnaire works. How it looks is in questionnaire.tsx.
import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { CheckMark } from '../../icons/check-mark'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { countSteps, SharedStepIndex } from './steps'

interface QuestionnaireShare {
  stepIndex: number
  stepCount: number
  readAnswer: (answeredStep: number) => string | null
  showEarlierStep: () => void
  showLaterStep: () => void
  storeAnswer: (answeredStep: number, picked: string) => void
}

type StepAnswers = Readonly<Record<number, string>>

interface ChoicesAnswer {
  // The picked choice, when the app keeps it.
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((picked: string) => void) | undefined
}

export interface QuestionnaireProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface QuestionnaireProgressProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

export interface QuestionnaireItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface QuestionnaireChoicesProps {
  children: ReactNode
  // The picked choice, when the app keeps it.
  value?: string
  defaultValue?: string
  onValueChange?: (picked: string) => void
  style?: StyleProp<ViewStyle>
}

export interface QuestionnaireChoiceProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value: string
}

export interface QuestionnaireInputProps {
  onChangeText?: (typed: string) => void
  placeholder?: string
  style?: StyleProp<TextStyle>
  value?: string
}

export interface QuestionnaireActionProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface QuestionnaireBoxProps extends QuestionnaireProps {
  // The component that makes one step.
  stepType: unknown
}

interface ChoiceButtonProps extends QuestionnaireChoiceProps {
  boxStyle: StyleProp<ViewStyle>
  chosenStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  markSlotStyle: StyleProp<ViewStyle>
  emptyMarkStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<ViewStyle>
  labelStyle: StyleProp<TextStyle>
}

interface QuestionnaireFieldProps extends QuestionnaireInputProps {
  focusedStyle: StyleProp<TextStyle>
}

export interface ActionLooks {
  restingStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  wordsStyle: StyleProp<TextStyle>
  disabledStyle?: StyleProp<ViewStyle>
}

type ActionProps = QuestionnaireActionProps & ActionLooks

interface ActionButtonProps extends ActionLooks {
  children: ReactNode
  isDisabled?: boolean
  onPress: () => void
  style: StyleProp<ViewStyle> | undefined
}

const ENTRANCE_MILLISECONDS = 200
const STEP_SLIDE_DISTANCE = 8

const SharedQuestionnaire = createContext<QuestionnaireShare | null>(null)
const SharedChoices = createContext<ChoicesAnswer>({})

export function QuestionnaireBox({
  children,
  style,
  stepType,
}: QuestionnaireBoxProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [answersByStep, setAnswersByStep] = useState<StepAnswers>({})
  const { stepCount, numberedChildren } = countSteps(children, stepType)

  function readAnswer(answeredStep: number) {
    return answersByStep[answeredStep] ?? null
  }

  function storeAnswer(answeredStep: number, picked: string) {
    setAnswersByStep(function keepPicked(currentAnswers) {
      return { ...currentAnswers, [answeredStep]: picked }
    })
  }

  function showEarlierStep() {
    setStepIndex(function moveEarlier(currentIndex) {
      if (currentIndex == 0) {
        return currentIndex
      }

      return currentIndex - 1
    })
  }

  function showLaterStep() {
    setStepIndex(function moveLater(currentIndex) {
      if (currentIndex >= stepCount - 1) {
        return currentIndex
      }

      return currentIndex + 1
    })
  }

  const share: QuestionnaireShare = {
    stepIndex,
    stepCount,
    readAnswer,
    showEarlierStep,
    showLaterStep,
    storeAnswer,
  }

  return (
    <SharedQuestionnaire value={share}>
      <View style={style}>{numberedChildren}</View>
    </SharedQuestionnaire>
  )
}

export function StepCounter({ children, style }: QuestionnaireProgressProps) {
  const share = useQuestionnaire()
  const progress = readProgressText(children, share.stepIndex, share.stepCount)

  return <Text style={style}>{progress}</Text>
}

// Drawn only while it is the current step, and fades in from below.
export function QuestionnaireStep({ children, style }: QuestionnaireItemProps) {
  const share = useQuestionnaire()
  const stepIndex = useStepIndex()
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const opacity = useAnimatedValue(0)
  const slide = useAnimatedValue(STEP_SLIDE_DISTANCE)
  const isCurrentStep = stepIndex == share.stepIndex

  useEffect(
    function fadeStepIn() {
      if (isCurrentStep == false) {
        opacity.setValue(0)
        slide.setValue(STEP_SLIDE_DISTANCE)
        return
      }

      const isNativeDriver = canUseNativeDriver()

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: ENTRANCE_MILLISECONDS * fadeScale,
          useNativeDriver: isNativeDriver,
        }),
        Animated.timing(slide, {
          toValue: 0,
          duration: ENTRANCE_MILLISECONDS * timeScale,
          useNativeDriver: isNativeDriver,
        }),
      ]).start()
    },
    [fadeScale, isCurrentStep, opacity, slide, timeScale],
  )

  if (isCurrentStep == false) {
    return null
  }

  const entrance = { opacity, transform: [{ translateY: slide }] }

  return <Animated.View style={[style, entrance]}>{children}</Animated.View>
}

export function ChoiceGroup({
  children,
  value,
  defaultValue,
  onValueChange,
  style,
}: QuestionnaireChoicesProps) {
  return (
    <SharedChoices value={{ value, defaultValue, onValueChange }}>
      <View accessibilityRole="radiogroup" style={style}>
        {children}
      </View>
    </SharedChoices>
  )
}

export function ChoiceButton({
  children,
  style,
  value: choice,
  boxStyle,
  chosenStyle,
  pressedStyle,
  fillStyle,
  markSlotStyle,
  emptyMarkStyle,
  wordsStyle,
  labelStyle,
}: ChoiceButtonProps) {
  const share = useQuestionnaire()
  const stepIndex = useStepIndex()
  const choices = useContext(SharedChoices)
  const picked = share.readAnswer(stepIndex) ?? choices.defaultValue
  const isChosen = (choices.value ?? picked) == choice
  const fadeScale = useFadeScale()
  const fill = useAnimatedValue(readChosenFill(isChosen))

  useEffect(
    function fadeChosenPlate() {
      Animated.timing(fill, {
        toValue: readChosenFill(isChosen),
        duration: ENTRANCE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [fadeScale, fill, isChosen],
  )

  function handleChoicePress() {
    share.storeAnswer(stepIndex, choice)
    choices.onValueChange?.(choice)
  }

  function pickChoiceLook({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [boxStyle, pressedStyle, style]
    }

    if (isChosen) {
      return [boxStyle, chosenStyle, style]
    }

    return [boxStyle, style]
  }

  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={isChosen}
      style={pickChoiceLook}
      onPress={handleChoicePress}
    >
      <Animated.View
        pointerEvents="none"
        style={[fillStyle, { opacity: fill }]}
      />

      <View style={markSlotStyle}>
        {isChosen && <CheckMark />}
        {isChosen == false && <View style={emptyMarkStyle} />}
      </View>

      <View style={wordsStyle}>
        {Children.map(children, function showChoiceChild(child) {
          if (typeof child == 'string') {
            return <Text style={labelStyle}>{child}</Text>
          }

          return child
        })}
      </View>
    </Pressable>
  )
}

export function QuestionnaireField({
  focusedStyle,
  style,
  ...settings
}: QuestionnaireFieldProps) {
  const design = useDesign()

  return (
    <TextInput
      focusedLook={focusedStyle}
      placeholderTextColor={design.mutedForeground}
      style={style}
      {...settings}
    />
  )
}

export function PreviousButton({ onPress, ...looks }: ActionProps) {
  const share = useQuestionnaire()

  function handlePreviousPress() {
    share.showEarlierStep()
    onPress?.()
  }

  return (
    <ActionButton
      {...looks}
      isDisabled={share.stepIndex == 0}
      style={looks.style}
      onPress={handlePreviousPress}
    />
  )
}

// Skip and next both go one step on, and neither is there on the last step.
export function LaterButton({ onPress, ...looks }: ActionProps) {
  const share = useQuestionnaire()

  if (readIsLastStep(share.stepIndex, share.stepCount)) {
    return null
  }

  function handleLaterPress() {
    share.showLaterStep()
    onPress?.()
  }

  return (
    <ActionButton {...looks} style={looks.style} onPress={handleLaterPress} />
  )
}

export function SubmitButton({ onPress, ...looks }: ActionProps) {
  const share = useQuestionnaire()

  if (readIsLastStep(share.stepIndex, share.stepCount) == false) {
    return null
  }

  function handleSubmitPress() {
    onPress?.()
  }

  return (
    <ActionButton {...looks} style={looks.style} onPress={handleSubmitPress} />
  )
}

function ActionButton({
  children,
  isDisabled = false,
  onPress,
  style,
  restingStyle,
  pressedStyle,
  wordsStyle,
  disabledStyle,
}: ActionButtonProps) {
  function pickPressStyle({ pressed }: PressableStateCallbackType) {
    if (isDisabled) {
      return [restingStyle, disabledStyle, style]
    }

    if (pressed) {
      return [pressedStyle, style]
    }

    return [restingStyle, style]
  }

  let words = children

  if (typeof children == 'string') {
    words = <Text style={wordsStyle}>{children}</Text>
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      style={pickPressStyle}
      onPress={onPress}
    >
      {words}
    </Pressable>
  )
}

function useQuestionnaire(): QuestionnaireShare {
  const share = useContext(SharedQuestionnaire)

  if (share == null) {
    throw new Error('Questionnaire parts must sit inside Questionnaire')
  }

  return share
}

function useStepIndex(): number {
  const stepIndex = useContext(SharedStepIndex)

  if (stepIndex == null) {
    throw new Error(
      'Questionnaire step parts must sit inside QuestionnaireItem',
    )
  }

  return stepIndex
}

function readIsLastStep(stepIndex: number, stepCount: number): boolean {
  if (stepCount == 0) {
    return false
  }

  return stepIndex == stepCount - 1
}

// {current} and {count} in the passed words become the step numbers.
function readProgressText(
  pattern: ReactNode,
  stepIndex: number,
  stepCount: number,
): ReactNode {
  const shownStep = stepIndex + 1

  if (pattern == null) {
    return `${shownStep} / ${stepCount}`
  }

  if (typeof pattern == 'string') {
    const withCurrent = pattern.replaceAll('{current}', String(shownStep))

    return withCurrent.replaceAll('{count}', String(stepCount))
  }

  return pattern
}

function readChosenFill(isChosen: boolean): number {
  if (isChosen) {
    return 1
  }

  return 0
}
