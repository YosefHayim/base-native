import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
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
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'
import { Text, TextInput } from '../words-and-labels/text'

interface QuestionnaireShare {
  stepIndex: number
  stepCount: number
  readAnswer: (answeredStep: number) => string | null
  showEarlierStep: () => void
  showLaterStep: () => void
  storeAnswer: (answeredStep: number, picked: string) => void
}

type StepAnswers = Readonly<Record<number, string>>

interface StampPass {
  nextIndex: number
  stamped: ReactNode
}

interface OutlinePress {
  isDisabled: boolean
  isPressed: boolean
  style: StyleProp<ViewStyle> | undefined
}

interface ChoicePress {
  isChosen: boolean
  isPressed: boolean
  style: StyleProp<ViewStyle> | undefined
}

interface StepEntrance {
  opacity: Animated.Value
  slide: Animated.Value
  timeScale: number
  fadeScale: number
}

type ActionTone = 'outline' | 'primary'

interface QuestionnaireProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface QuestionnaireProgressProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface QuestionnaireTitleProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface ChoicesAnswer {
  // The picked choice, when the app keeps it.
  value?: string | undefined
  defaultValue?: string | undefined
  onValueChange?: ((picked: string) => void) | undefined
}

interface QuestionnaireChoicesProps {
  children: ReactNode
  // The picked choice, when the app keeps it.
  value?: string
  defaultValue?: string
  onValueChange?: (picked: string) => void
  style?: StyleProp<ViewStyle>
}

interface QuestionnaireChoiceProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value: string
}

interface QuestionnaireChoiceDescriptionProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireInputProps {
  onChangeText?: (typed: string) => void
  placeholder?: string
  style?: StyleProp<TextStyle>
  value?: string
}

interface QuestionnaireErrorProps {
  children?: ReactNode
  style?: StyleProp<TextStyle>
}

interface QuestionnaireActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface QuestionnaireActionProps {
  children: ReactNode
  onPress?: () => void
  style?: StyleProp<ViewStyle>
}

interface ChoiceMarkProps {
  isChosen: boolean
}

interface ActionWordsProps {
  children: ReactNode
  tone: ActionTone
}

interface ActionButtonProps {
  children: ReactNode
  isDisabled?: boolean
  onPress: () => void
  style: StyleProp<ViewStyle> | undefined
  tone: ActionTone
}

type QuestionnaireWriting = Pick<
  QuestionnaireInputProps,
  'onChangeText' | 'placeholder' | 'value'
>

type ActionWordsLook = Styles['outlineWords'] | Styles['primaryWords']

function wrapStep(nextIndex: number, node: ReactNode): StampPass {
  const stepIndex = nextIndex
  const followingIndex = nextIndex + 1

  return {
    nextIndex: followingIndex,
    stamped: (
      <QuestionnaireStepSlot key={stepIndex} value={stepIndex}>
        {node}
      </QuestionnaireStepSlot>
    ),
  }
}

function ChoiceMark({ isChosen }: ChoiceMarkProps) {
  const styles = useStyles(createStyles)

  if (isChosen == false) {
    return (
      <View style={styles.markSlot}>
        <View style={styles.emptyMark} />
      </View>
    )
  }

  return (
    <View style={styles.markSlot}>
      <CheckMark />
    </View>
  )
}

function ActionWords({ children, tone }: ActionWordsProps) {
  const styles = useStyles(createStyles)

  if (typeof children == 'string') {
    const wordsLook = pickActionWordsLook(tone, styles)

    return <Text style={wordsLook}>{children}</Text>
  }

  return children
}

function ActionButton({
  children,
  isDisabled = false,
  onPress,
  style,
  tone,
}: ActionButtonProps) {
  const styles = useStyles(createStyles)

  function pickPressStyle(
    pressed: PressableStateCallbackType,
  ): StyleProp<ViewStyle> {
    switch (tone) {
      case 'outline':
        return pickOutlinePressLook(
          {
            isDisabled,
            isPressed: pressed.pressed,
            style,
          },
          styles,
        )

      case 'primary':
        return pickPrimaryPressLook(pressed.pressed, style, styles)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      style={pickPressStyle}
      onPress={onPress}
    >
      <ActionWords tone={tone}>{children}</ActionWords>
    </Pressable>
  )
}

export function Questionnaire({ children, style }: QuestionnaireProps) {
  const styles = useStyles(createStyles)
  const [stepIndex, setStepIndex] = useState(0)
  const [answersByStep, setAnswersByStep] = useState<StepAnswers>({})
  const stamped = stampSteps(children)
  const stepCount = stamped.nextIndex
  const stampedNodes = stamped.stamped

  function readAnswer(answeredStep: number) {
    return readStoredAnswer(answersByStep, answeredStep)
  }

  function storeAnswer(answeredStep: number, picked: string) {
    function keepPicked(currentAnswers: StepAnswers) {
      return {
        ...currentAnswers,
        [answeredStep]: picked,
      }
    }

    setAnswersByStep(keepPicked)
  }

  function showEarlierStep() {
    function moveEarlier(currentIndex: number) {
      if (currentIndex == 0) {
        return currentIndex
      }

      return currentIndex - 1
    }

    setStepIndex(moveEarlier)
  }

  function showLaterStep() {
    function moveLater(currentIndex: number) {
      const lastIndex = stepCount - 1

      if (currentIndex >= lastIndex) {
        return currentIndex
      }

      return currentIndex + 1
    }

    setStepIndex(moveLater)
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
    <QuestionnaireShareSlot value={share}>
      <View style={[styles.root, style]}>{stampedNodes}</View>
    </QuestionnaireShareSlot>
  )
}

export function QuestionnaireProgress({
  children,
  style,
}: QuestionnaireProgressProps) {
  const styles = useStyles(createStyles)
  const shared = useQuestionnaireShare()
  const progressText = readProgressText(
    children,
    shared.stepIndex,
    shared.stepCount,
  )

  return <Text style={[styles.progress, style]}>{progressText}</Text>
}

export function QuestionnaireItem({ children, style }: QuestionnaireItemProps) {
  const styles = useStyles(createStyles)
  const shared = useQuestionnaireShare()
  const stepIndex = useStepIndex()
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const opacity = useAnimatedValue(0)
  const slide = useAnimatedValue(STEP_SLIDE_DISTANCE)
  const isCurrentStep = stepIndex == shared.stepIndex

  useEffect(
    function fadeStepIn() {
      if (isCurrentStep == false) {
        opacity.setValue(0)
        slide.setValue(STEP_SLIDE_DISTANCE)
        return
      }

      playStepEntrance({ opacity, slide, timeScale, fadeScale })
    },
    [fadeScale, isCurrentStep, opacity, slide, timeScale],
  )

  if (isCurrentStep == false) {
    return null
  }

  const entranceLook = { opacity, transform: [{ translateY: slide }] }

  return (
    <Animated.View style={[styles.step, style, entranceLook]}>
      {children}
    </Animated.View>
  )
}

export function QuestionnaireTitle({
  children,
  style,
}: QuestionnaireTitleProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.title, style]}>{children}</Text>
}

export function QuestionnaireDescription({
  children,
  style,
}: QuestionnaireDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.description, style]}>{children}</Text>
}

export function QuestionnaireChoices({
  children,
  value,
  defaultValue,
  onValueChange,
  style,
}: QuestionnaireChoicesProps) {
  const styles = useStyles(createStyles)

  return (
    <ChoicesAnswerSlot value={{ value, defaultValue, onValueChange }}>
      <View accessibilityRole="radiogroup" style={[styles.choices, style]}>
        {children}
      </View>
    </ChoicesAnswerSlot>
  )
}

export function QuestionnaireChoice({
  children,
  style,
  value: choice,
}: QuestionnaireChoiceProps) {
  const styles = useStyles(createStyles)
  const shared = useQuestionnaireShare()
  const stepIndex = useStepIndex()
  const choices = useContext(ChoicesAnswerSlot)
  const picked = shared.readAnswer(stepIndex) ?? choices.defaultValue
  const isChosen = (choices.value ?? picked) == choice
  const fadeScale = useFadeScale()
  const fill = useAnimatedValue(readChosenFill(isChosen))

  useEffect(
    function fadeChosenPlate() {
      fadeChosenFill(fill, isChosen, fadeScale)
    },
    [fadeScale, fill, isChosen],
  )

  function handleChoicePress() {
    shared.storeAnswer(stepIndex, choice)
    choices.onValueChange?.(choice)
  }

  function pickPressedChoiceLook({ pressed }: PressableStateCallbackType) {
    return pickChoiceLook({ isChosen, isPressed: pressed, style }, styles)
  }

  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={isChosen}
      style={pickPressedChoiceLook}
      onPress={handleChoicePress}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.choiceFill, { opacity: fill }]}
      />

      <ChoiceMark isChosen={isChosen} />
      <View style={styles.choiceWords}>
        {Children.map(children, function showChoiceChild(child) {
          if (typeof child == 'string') {
            return <Text style={styles.choiceLabel}>{child}</Text>
          }

          return child
        })}
      </View>
    </Pressable>
  )
}

export function QuestionnaireChoiceDescription({
  children,
  style,
}: QuestionnaireChoiceDescriptionProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.choiceDetail, style]}>{children}</Text>
}

export function QuestionnaireInput({
  onChangeText,
  placeholder,
  style,
  value: typed,
}: QuestionnaireInputProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const withTyped = includeTyped({}, typed)
  const withChange = includeChange(withTyped, onChangeText)
  const writing = includePlaceholder(withChange, placeholder)

  return (
    <TextInput
      focusedLook={styles.fieldFocused}
      placeholderTextColor={design.mutedForeground}
      style={[styles.field, style]}
      {...writing}
    />
  )
}

export function QuestionnaireError({
  children,
  style,
}: QuestionnaireErrorProps) {
  const styles = useStyles(createStyles)

  if (children == null) {
    return null
  }

  return <Text style={[styles.error, style]}>{children}</Text>
}

export function QuestionnaireActions({
  children,
  style,
}: QuestionnaireActionsProps) {
  const styles = useStyles(createStyles)

  return <View style={[styles.actions, style]}>{children}</View>
}

export function QuestionnairePrevious({
  children,
  onPress,
  style,
}: QuestionnaireActionProps) {
  const shared = useQuestionnaireShare()

  function handlePreviousPress() {
    shared.showEarlierStep()
    callPress(onPress)
  }

  return (
    <ActionButton
      isDisabled={shared.stepIndex == 0}
      style={style}
      tone="outline"
      onPress={handlePreviousPress}
    >
      {children}
    </ActionButton>
  )
}

export function QuestionnaireSkip({
  children,
  onPress,
  style,
}: QuestionnaireActionProps) {
  const shared = useQuestionnaireShare()

  if (readIsLastStep(shared.stepIndex, shared.stepCount)) {
    return null
  }

  function handleSkipPress() {
    shared.showLaterStep()
    callPress(onPress)
  }

  return (
    <ActionButton style={style} tone="outline" onPress={handleSkipPress}>
      {children}
    </ActionButton>
  )
}

export function QuestionnaireNext({
  children,
  onPress,
  style,
}: QuestionnaireActionProps) {
  const shared = useQuestionnaireShare()

  if (readIsLastStep(shared.stepIndex, shared.stepCount)) {
    return null
  }

  function handleNextPress() {
    shared.showLaterStep()
    callPress(onPress)
  }

  return (
    <ActionButton style={style} tone="primary" onPress={handleNextPress}>
      {children}
    </ActionButton>
  )
}

export function QuestionnaireSubmit({
  children,
  onPress,
  style,
}: QuestionnaireActionProps) {
  const shared = useQuestionnaireShare()

  if (readIsLastStep(shared.stepIndex, shared.stepCount) == false) {
    return null
  }

  function handleSubmitPress() {
    callPress(onPress)
  }

  return (
    <ActionButton style={style} tone="primary" onPress={handleSubmitPress}>
      {children}
    </ActionButton>
  )
}
const LABEL_WEIGHT = '500' as const
const TITLE_WEIGHT = '600' as const

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      flexDirection: 'column',
      gap: design.dialogGap,
      width: '100%',
    },
    progress: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    step: {
      flexDirection: 'column',
      gap: design.dialogGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: TITLE_WEIGHT,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    choices: {
      flexDirection: 'column',
      gap: design.actionGap,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingVertical: design.actionGap,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      overflow: 'hidden',
      backgroundColor: design.transparent,
    },
    choiceFill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: design.accent,
      borderRadius: design.radiusMedium,
    },
    markSlot: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyMark: {
      width: 16,
      height: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: design.emptyControl,
    },
    choiceChosen: {
      borderColor: design.chosenControl,
    },
    choicePressed: {
      opacity: 0.7,
    },
    choiceWords: {
      flexGrow: 1,
      flexShrink: 1,
      gap: design.captionGap,
    },
    choiceLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.switchThumb,
      fontWeight: LABEL_WEIGHT,
    },
    choiceDetail: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    field: {
      width: '100%',
      height: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    error: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
    },
    action: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
      borderRadius: design.radiusMedium,
      alignItems: 'center',
      justifyContent: 'center',
    },
    outlinePlate: {
      backgroundColor: design.background,
      borderWidth: 1,
      borderColor: design.border,
    },
    outlinePressed: {
      backgroundColor: design.accent,
    },
    primaryPlate: {
      backgroundColor: design.primary,
    },
    primaryPressed: {
      backgroundColor: design.primaryPressed,
    },
    outlineWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    primaryWords: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: LABEL_WEIGHT,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

// Count steps from the element tree so progress knows the total before paint.
function isStampableElement(
  node: ReactNode,
): node is ReactElement<{ children?: ReactNode }> {
  return isValidElement(node)
}

function stampElementChildren(
  node: ReactElement<{ children?: ReactNode }>,
  nextIndex: number,
): StampPass {
  const nested = node.props.children

  if (nested == null) {
    return {
      nextIndex,
      stamped: node,
    }
  }

  const stampedNested = stampNodes(nested, nextIndex)
  const stamped = cloneElement(node, {}, stampedNested.stamped)

  return {
    nextIndex: stampedNested.nextIndex,
    stamped,
  }
}

function stampElement(
  node: ReactElement<{ children?: ReactNode }>,
  nextIndex: number,
): StampPass {
  if (node.type == QuestionnaireItem) {
    return wrapStep(nextIndex, node)
  }

  return stampElementChildren(node, nextIndex)
}

function stampNode(node: ReactNode, nextIndex: number): StampPass {
  if (isStampableElement(node)) {
    return stampElement(node, nextIndex)
  }

  return {
    nextIndex,
    stamped: node,
  }
}

function readStampedChildren(stampedList: ReactNode[]): ReactNode {
  if (stampedList.length == 0) {
    return null
  }

  if (stampedList.length == 1) {
    const onlyChild = stampedList[0]

    if (onlyChild == null) {
      return null
    }

    return onlyChild
  }

  return stampedList
}

function stampNodes(nodes: ReactNode, startIndex: number): StampPass {
  const childList = Children.toArray(nodes)
  const stampedList: ReactNode[] = []
  let nextIndex = startIndex

  for (const child of childList) {
    const stampedChild = stampNode(child, nextIndex)

    stampedList.push(stampedChild.stamped)
    nextIndex = stampedChild.nextIndex
  }

  return {
    nextIndex,
    stamped: readStampedChildren(stampedList),
  }
}

function stampSteps(children: ReactNode): StampPass {
  return stampNodes(children, 0)
}

function readStoredAnswer(
  answers: StepAnswers,
  answeredStep: number,
): string | null {
  const stored = answers[answeredStep]

  if (stored == null) {
    return null
  }

  return stored
}

function readIsLastStep(stepIndex: number, stepCount: number): boolean {
  if (stepCount == 0) {
    return false
  }

  const lastIndex = stepCount - 1

  return stepIndex == lastIndex
}

// {current} and {count} in the preview copy become the step numbers.
function fillProgressPattern(
  pattern: string,
  stepIndex: number,
  stepCount: number,
): string {
  const shownStep = stepIndex + 1
  const withCurrent = pattern.replaceAll('{current}', String(shownStep))

  return withCurrent.replaceAll('{count}', String(stepCount))
}

function readCountedSteps(stepIndex: number, stepCount: number): string {
  const shownStep = stepIndex + 1

  return `${shownStep} / ${stepCount}`
}

function readProgressText(
  pattern: ReactNode,
  stepIndex: number,
  stepCount: number,
): ReactNode {
  if (pattern == null) {
    return readCountedSteps(stepIndex, stepCount)
  }

  if (typeof pattern == 'string') {
    return fillProgressPattern(pattern, stepIndex, stepCount)
  }

  return pattern
}

function callPress(onPress: (() => void) | undefined) {
  if (onPress == null) {
    return
  }

  onPress()
}

function playStepEntrance({
  opacity,
  slide,
  timeScale,
  fadeScale,
}: StepEntrance) {
  const isNativeDriver = canUseNativeDriver()

  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: ENTRANCE_MILLISECONDS * fadeScale,
    useNativeDriver: isNativeDriver,
  })

  const rise = Animated.timing(slide, {
    toValue: 0,
    duration: ENTRANCE_MILLISECONDS * timeScale,
    useNativeDriver: isNativeDriver,
  })

  const entrance = Animated.parallel([fade, rise])

  entrance.start()
}

function readChosenFill(isChosen: boolean): number {
  if (isChosen) {
    return 1
  }

  return 0
}

function fadeChosenFill(
  fill: Animated.Value,
  isChosen: boolean,
  fadeScale: number,
) {
  const fillTarget = readChosenFill(isChosen)

  const fade = Animated.timing(fill, {
    toValue: fillTarget,
    duration: ENTRANCE_MILLISECONDS * fadeScale,
    useNativeDriver: canUseNativeDriver(),
  })

  fade.start()
}

function pickChoiceLook(
  { isChosen, isPressed, style }: ChoicePress,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isPressed) {
    return [styles.choice, styles.choicePressed, style]
  }

  if (isChosen) {
    return [styles.choice, styles.choiceChosen, style]
  }

  return [styles.choice, style]
}

function pickOutlinePressLook(
  plate: OutlinePress,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (plate.isDisabled) {
    return [styles.action, styles.outlinePlate, styles.disabled, plate.style]
  }

  if (plate.isPressed) {
    return [styles.action, styles.outlinePressed, plate.style]
  }

  return [styles.action, styles.outlinePlate, plate.style]
}

function pickPrimaryPressLook(
  isPressed: boolean,
  style: StyleProp<ViewStyle> | undefined,
  styles: Styles,
): StyleProp<ViewStyle> {
  if (isPressed) {
    return [styles.action, styles.primaryPressed, style]
  }

  return [styles.action, styles.primaryPlate, style]
}

function pickActionWordsLook(
  tone: ActionTone,
  styles: Styles,
): ActionWordsLook {
  switch (tone) {
    case 'outline':
      return styles.outlineWords

    case 'primary':
      return styles.primaryWords
  }
}

function includeTyped(
  writing: QuestionnaireWriting,
  typed: string | undefined,
): QuestionnaireWriting {
  if (typed == null) {
    return writing
  }

  return {
    ...writing,
    value: typed,
  }
}

function includeChange(
  writing: QuestionnaireWriting,
  onChangeText: ((typed: string) => void) | undefined,
): QuestionnaireWriting {
  if (onChangeText == null) {
    return writing
  }

  return {
    ...writing,
    onChangeText,
  }
}

function includePlaceholder(
  writing: QuestionnaireWriting,
  placeholder: string | undefined,
): QuestionnaireWriting {
  if (placeholder == null) {
    return writing
  }

  return {
    ...writing,
    placeholder,
  }
}

function useQuestionnaireShare(): QuestionnaireShare {
  const shared = useContext(QuestionnaireShareSlot)

  if (shared == null) {
    throw new Error('Questionnaire parts must sit inside Questionnaire')
  }

  return shared
}

function useStepIndex(): number {
  const stepIndex = useContext(QuestionnaireStepSlot)

  if (stepIndex == null) {
    throw new Error(
      'Questionnaire step parts must sit inside QuestionnaireItem',
    )
  }

  return stepIndex
}

const ENTRANCE_MILLISECONDS = 200
const STEP_SLIDE_DISTANCE = 8

const QuestionnaireShareSlot = createContext<QuestionnaireShare | null>(null)
const QuestionnaireStepSlot = createContext<number | null>(null)
const ChoicesAnswerSlot = createContext<ChoicesAnswer>({})

prepareStyles(createStyles)
