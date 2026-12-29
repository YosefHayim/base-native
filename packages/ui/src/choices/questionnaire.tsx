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
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text, TextInput } from '../design/text'
import { useFadeScale, useTimeScale } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'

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

type ActionWordsLook = Looks['outlineWords'] | Looks['primaryWords']

function wrapStep(nextIndex: number, node: ReactNode): StampPass {
  const stepIndex = nextIndex
  const followingIndex = nextIndex + 1

  return {
    nextIndex: followingIndex,
    stamped: (
      <QuestionnaireStepSlot.Provider key={stepIndex} value={stepIndex}>
        {node}
      </QuestionnaireStepSlot.Provider>
    ),
  }
}

function ChoiceMark({ isChosen }: ChoiceMarkProps) {
  const looks = useLooks(describeLooks)
  const isMarkHidden = isChosen == false

  if (isMarkHidden) {
    return (
      <View style={looks.markSlot}>
        <View style={looks.emptyMark} />
      </View>
    )
  }

  return (
    <View style={looks.markSlot}>
      <CheckMark />
    </View>
  )
}

function ActionWords({ children, tone }: ActionWordsProps) {
  const looks = useLooks(describeLooks)
  const isWords = typeof children == 'string'

  if (isWords) {
    const wordsLook = pickActionWordsLook(tone, looks)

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
  const looks = useLooks(describeLooks)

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
          looks,
        )

      case 'primary':
        return pickPrimaryPressLook(pressed.pressed, style, looks)
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={pickPressStyle}
      onPress={onPress}
    >
      <ActionWords tone={tone}>{children}</ActionWords>
    </Pressable>
  )
}

export function Questionnaire({ children, style }: QuestionnaireProps) {
  const looks = useLooks(describeLooks)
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
      const isFirst = currentIndex == 0

      if (isFirst) {
        return currentIndex
      }

      return currentIndex - 1
    }

    setStepIndex(moveEarlier)
  }

  function showLaterStep() {
    function moveLater(currentIndex: number) {
      const lastIndex = stepCount - 1
      const isLast = currentIndex >= lastIndex

      if (isLast) {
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
    <QuestionnaireShareSlot.Provider value={share}>
      <View style={[looks.root, style]}>{stampedNodes}</View>
    </QuestionnaireShareSlot.Provider>
  )
}

export function QuestionnaireProgress({
  children,
  style,
}: QuestionnaireProgressProps) {
  const looks = useLooks(describeLooks)
  const shared = useQuestionnaireShare()
  const progressText = readProgressText(
    children,
    shared.stepIndex,
    shared.stepCount,
  )

  return <Text style={[looks.progress, style]}>{progressText}</Text>
}

export function QuestionnaireItem({ children, style }: QuestionnaireItemProps) {
  const looks = useLooks(describeLooks)
  const shared = useQuestionnaireShare()
  const stepIndex = useStepIndex()
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const [opacity] = useState(createHiddenOpacity)
  const [slide] = useState(createStepSlide)
  const isCurrentStep = stepIndex == shared.stepIndex

  useEffect(
    function fadeStepIn() {
      const isStepHidden = isCurrentStep == false

      if (isStepHidden) {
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
    <Animated.View style={[looks.step, style, entranceLook]}>
      {children}
    </Animated.View>
  )
}

export function QuestionnaireTitle({
  children,
  style,
}: QuestionnaireTitleProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.title, style]}>{children}</Text>
}

export function QuestionnaireDescription({
  children,
  style,
}: QuestionnaireDescriptionProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.description, style]}>{children}</Text>
}

export function QuestionnaireChoices({
  children,
  value,
  defaultValue,
  onValueChange,
  style,
}: QuestionnaireChoicesProps) {
  const looks = useLooks(describeLooks)

  return (
    <ChoicesAnswerSlot.Provider value={{ value, defaultValue, onValueChange }}>
      <View accessibilityRole="radiogroup" style={[looks.choices, style]}>
        {children}
      </View>
    </ChoicesAnswerSlot.Provider>
  )
}

export function QuestionnaireChoice({
  children,
  style,
  value: choice,
}: QuestionnaireChoiceProps) {
  const looks = useLooks(describeLooks)
  const shared = useQuestionnaireShare()
  const stepIndex = useStepIndex()
  const choices = useContext(ChoicesAnswerSlot)
  const picked = shared.readAnswer(stepIndex) ?? choices.defaultValue
  const isChosen = (choices.value ?? picked) == choice
  const fadeScale = useFadeScale()
  const [fill] = useState(function createStoredFill() {
    return createChosenFill(isChosen)
  })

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
    return pickChoiceLook({ isChosen, isPressed: pressed, style }, looks)
  }

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      style={pickPressedChoiceLook}
      onPress={handleChoicePress}
    >
      <Animated.View
        pointerEvents="none"
        style={[looks.choiceFill, { opacity: fill }]}
      />

      <ChoiceMark isChosen={isChosen} />
      <View style={looks.choiceWords}>
        {Children.map(children, function showChoiceChild(child) {
          if (typeof child == 'string') {
            return <Text style={looks.choiceLabel}>{child}</Text>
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
  const looks = useLooks(describeLooks)

  return <Text style={[looks.choiceDetail, style]}>{children}</Text>
}

export function QuestionnaireInput({
  onChangeText,
  placeholder,
  style,
  value: typed,
}: QuestionnaireInputProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const withTyped = includeTyped({}, typed)
  const withChange = includeChange(withTyped, onChangeText)
  const writing = includePlaceholder(withChange, placeholder)

  return (
    <TextInput
      focusedLook={looks.fieldFocused}
      placeholderTextColor={design.mutedForeground}
      style={[looks.field, style]}
      {...writing}
    />
  )
}

export function QuestionnaireError({
  children,
  style,
}: QuestionnaireErrorProps) {
  const looks = useLooks(describeLooks)
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return null
  }

  return <Text style={[looks.error, style]}>{children}</Text>
}

export function QuestionnaireActions({
  children,
  style,
}: QuestionnaireActionsProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.actions, style]}>{children}</View>
}

export function QuestionnairePrevious({
  children,
  onPress,
  style,
}: QuestionnaireActionProps) {
  const shared = useQuestionnaireShare()
  const isFirstStep = shared.stepIndex == 0

  function handlePreviousPress() {
    shared.showEarlierStep()
    callPress(onPress)
  }

  return (
    <ActionButton
      isDisabled={isFirstStep}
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
  const isLastStep = readIsLastStep(shared.stepIndex, shared.stepCount)

  if (isLastStep) {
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
  const isLastStep = readIsLastStep(shared.stepIndex, shared.stepCount)

  if (isLastStep) {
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
  const isLastStep = readIsLastStep(shared.stepIndex, shared.stepCount)

  if (isLastStep == false) {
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
const HAIRLINE_WIDTH = 1
const LABEL_WEIGHT = '500' as const
const TITLE_WEIGHT = '600' as const

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      borderWidth: HAIRLINE_WIDTH,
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
      borderWidth: HAIRLINE_WIDTH,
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
      borderWidth: HAIRLINE_WIDTH,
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
      borderWidth: HAIRLINE_WIDTH,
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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
  const isNestedMissing = nested == null

  if (isNestedMissing) {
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
  const isStep = node.type == QuestionnaireItem

  if (isStep) {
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
  const isEmpty = stampedList.length == 0

  if (isEmpty) {
    return null
  }

  const isSingle = stampedList.length == 1

  if (isSingle) {
    const onlyChild = stampedList[0]
    const isOnlyChildMissing = onlyChild == null

    if (isOnlyChildMissing) {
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
  const isMissing = stored == null

  if (isMissing) {
    return null
  }

  return stored
}

function readIsLastStep(stepIndex: number, stepCount: number): boolean {
  const isThereNoStep = stepCount == 0

  if (isThereNoStep) {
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
  const isPatternMissing = pattern == null

  if (isPatternMissing) {
    return readCountedSteps(stepIndex, stepCount)
  }

  const isPatternText = typeof pattern == 'string'

  if (isPatternText) {
    return fillProgressPattern(pattern, stepIndex, stepCount)
  }

  return pattern
}

function callPress(onPress: (() => void) | undefined) {
  const isThereNoPress = onPress == null

  if (isThereNoPress) {
    return
  }

  onPress()
}

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createStepSlide() {
  return new Animated.Value(STEP_SLIDE_DISTANCE)
}

function canUseNativeDriver(): boolean {
  const isWeb = Platform.OS == 'web'

  if (isWeb) {
    return false
  }

  return true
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
  const isAccent = isChosen

  if (isAccent) {
    return 1
  }

  return 0
}

function createChosenFill(startChosen: boolean) {
  const startFill = readChosenFill(startChosen)

  return new Animated.Value(startFill)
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
  looks: Looks,
): StyleProp<ViewStyle> {
  if (isPressed) {
    return [looks.choice, looks.choicePressed, style]
  }

  if (isChosen) {
    return [looks.choice, looks.choiceChosen, style]
  }

  return [looks.choice, style]
}

function pickOutlinePressLook(
  plate: OutlinePress,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isBlocked = plate.isDisabled

  if (isBlocked) {
    return [looks.action, looks.outlinePlate, looks.disabled, plate.style]
  }

  const isPressed = plate.isPressed

  if (isPressed) {
    return [looks.action, looks.outlinePressed, plate.style]
  }

  return [looks.action, looks.outlinePlate, plate.style]
}

function pickPrimaryPressLook(
  isPressed: boolean,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
): StyleProp<ViewStyle> {
  const isPlatePressed = isPressed

  if (isPlatePressed) {
    return [looks.action, looks.primaryPressed, style]
  }

  return [looks.action, looks.primaryPlate, style]
}

function pickActionWordsLook(tone: ActionTone, looks: Looks): ActionWordsLook {
  switch (tone) {
    case 'outline':
      return looks.outlineWords

    case 'primary':
      return looks.primaryWords
  }
}

function includeTyped(
  writing: QuestionnaireWriting,
  typed: string | undefined,
): QuestionnaireWriting {
  const isTypedMissing = typed == null

  if (isTypedMissing) {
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
  const isChangeMissing = onChangeText == null

  if (isChangeMissing) {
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
  const isPlaceholderMissing = placeholder == null

  if (isPlaceholderMissing) {
    return writing
  }

  return {
    ...writing,
    placeholder,
  }
}

function useQuestionnaireShare(): QuestionnaireShare {
  const shared = useContext(QuestionnaireShareSlot)
  const isMissingShare = shared == null

  if (isMissingShare) {
    throw new Error('Questionnaire parts must sit inside Questionnaire')
  }

  return shared
}

function useStepIndex(): number {
  const stepIndex = useContext(QuestionnaireStepSlot)
  const isMissingStep = stepIndex == null

  if (isMissingStep) {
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

prepareLooks(describeLooks)
