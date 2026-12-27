import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Animated,
  BackHandler,
  Easing,
  Keyboard,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { Entrance } from './entrance'
import { ManyChoices, OneChoice, ScaleChoice } from './questions-screen-choices'
import {
  findFirstOpenQuestion,
  isAnswered,
  keepInRange,
  keepShownAnswers,
  listShownQuestions,
  pickPreviewHeight,
  type Question,
  type QuestionAnswer,
  type QuestionAnswers,
  toggleChoice,
} from './questions-screen-rules'
import { NumberAnswer, TextAnswer } from './questions-screen-typed'
import { ScreenButton } from './screen-button'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export type {
  Question,
  QuestionAnswer,
  QuestionAnswers,
  QuestionChoice,
} from './questions-screen-rules'

export interface QuestionsWords {
  back: string
  skip: string
  next: string
  done: string
  less: string
  more: string
  // {now} and {all} become numbers. Only a screen reader says it.
  progress: string
  choiceMissing: string
  textMissing: string
  numberMissing: string
  // The last page, with the finished preview.
  ready: string
  readyLine: string
  start: string
  failed: string
}

const DEFAULT_WORDS: QuestionsWords = {
  back: 'Back',
  skip: 'Skip',
  next: 'Continue',
  done: 'Done',
  less: 'One less',
  more: 'One more',
  progress: 'Question {now} of {all}',
  choiceMissing: 'Choose at least one',
  textMissing: 'Type an answer first',
  numberMissing: 'Type a number first',
  ready: 'Ready for you',
  readyLine: 'You can change all of this later',
  start: 'Get started',
  failed: "We couldn't save your answers. Check your connection and try again.",
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

interface QuestionsScreenProps {
  questions: readonly Question[]
  // The answers of somebody who stopped halfway. They go on where they were.
  defaultAnswers?: QuestionAnswers
  // A small picture of the app that changes with every answer.
  preview?: (answers: QuestionAnswers) => ReactNode
  words?: Partial<QuestionsWords>
  // Opens the keyboard when a question is there to type.
  autoFocus?: boolean
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  // After every answer, so nothing is lost when the app closes.
  onAnswer?: (answers: QuestionAnswers) => void
  onDone: (answers: QuestionAnswers) => ScreenAnswer | Promise<ScreenAnswer>
  // Leaves the first question.
  onBack?: (() => void) | undefined
}

// Where the person is. Without a question, they look at the finished preview.
interface Place {
  question: Question | undefined
  isReturning: boolean
  movement: 'none' | 'slide-start' | 'slide-end'
}

export function QuestionsScreen({
  questions,
  defaultAnswers = {},
  preview,
  words: ownWords,
  autoFocus = true,
  insets = NO_INSETS,
  style,
  onAnswer,
  onDone,
  onBack,
}: QuestionsScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)
  const [answers, setAnswers] = useState(defaultAnswers)
  const [place, setPlace] = useState<Place>(findStart)
  const typedField = useRef<TextInputInstance>(null)
  const goOnTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const windowSize = useWindowDimensions()
  const [screenHeight, setScreenHeight] = useState(windowSize.height)
  const keyboardHeight = useKeyboardHeight()
  const roomHeight = screenHeight - keyboardHeight

  const shownQuestions = listShownQuestions(questions, answers)
  const { question } = place
  const title = question?.title ?? words.ready
  let placeNumber = shownQuestions.length

  if (question != null) {
    placeNumber = findPlace(shownQuestions, question)
  }

  const isLast = placeNumber == shownQuestions.length - 1

  function findStart(): Place {
    const openQuestion = findFirstOpenQuestion(questions, defaultAnswers)
    const start: Place = {
      question: openQuestion,
      isReturning: false,
      movement: 'none',
    }

    // All is answered, and there is no last page to show.
    if (openQuestion == null && preview == null) {
      start.question = listShownQuestions(questions, defaultAnswers).at(-1)
      start.isReturning = true
    }

    return start
  }

  useEffect(function forgetTimerWithScreen() {
    return function forgetTimer() {
      clearTimeout(goOnTimer.current)
    }
  }, [])

  useEffect(
    function sayTheNewTitle() {
      // The other systems read a changed title by themselves.
      if (Platform.OS == 'ios' && place.movement != 'none') {
        AccessibilityInfo.announceForAccessibility(title)
      }
    },
    [place, title],
  )

  useEffect(
    function sayTheProblem() {
      if (Platform.OS == 'ios' && problem != null) {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  useEffect(function listenToAndroidBack() {
    if (Platform.OS != 'android') {
      return
    }

    const listener = BackHandler.addEventListener(
      'hardwareBackPress',
      function goBackInside() {
        if (placeNumber == 0) {
          return false
        }

        goBack()
        return true
      },
    )

    return function stopListening() {
      listener.remove()
    }
  })

  function rememberScreenHeight(event: LayoutChangeEvent) {
    setScreenHeight(event.nativeEvent.layout.height)
  }

  function goTo(
    nextQuestion: Question | undefined,
    movement: Place['movement'],
  ) {
    clearTimeout(goOnTimer.current)
    clearProblem()

    if (nextQuestion == null) {
      Keyboard.dismiss()
      setPlace({ question: undefined, isReturning: false, movement })
      return
    }

    const isReturning = isAnswered(answers[nextQuestion.id])

    setPlace({ question: nextQuestion, isReturning, movement })
  }

  function goBack() {
    if (isSending) {
      return
    }

    if (placeNumber == 0) {
      onBack?.()
      return
    }

    goTo(shownQuestions[placeNumber - 1], 'slide-start')
  }

  function finish(finalAnswers: QuestionAnswers) {
    send(function giveAnswersToApp() {
      return onDone(keepShownAnswers(questions, finalAnswers))
    })
  }

  // The new answer can add a question right after this one, or drop some.
  function goOn(answeredQuestion: Question, answer: QuestionAnswer) {
    const nextAnswers = { ...answers, [answeredQuestion.id]: answer }
    const nextQuestions = listShownQuestions(questions, nextAnswers)
    const nextQuestion =
      nextQuestions[findPlace(nextQuestions, answeredQuestion) + 1]

    setAnswers(nextAnswers)
    onAnswer?.(keepShownAnswers(questions, nextAnswers))

    if (nextQuestion == null && preview == null) {
      finish(nextAnswers)
      return
    }

    goTo(nextQuestion, 'slide-end')
  }

  function change(answeredQuestion: Question, answer: QuestionAnswer) {
    clearProblem()
    setAnswers({ ...answers, [answeredQuestion.id]: answer })
  }

  // One press is the whole answer. The short wait shows what was pressed.
  function chooseAndGoOn(answeredQuestion: Question, answer: QuestionAnswer) {
    change(answeredQuestion, answer)
    clearTimeout(goOnTimer.current)

    goOnTimer.current = setTimeout(function goOnByItself() {
      goOn(answeredQuestion, answer)
    }, CHOICE_IN_SIGHT_MILLISECONDS)
  }

  function pressMainButton() {
    if (question == null) {
      finish(answers)
      return
    }

    const answer = readAnswer(question, answers)

    if (question.kind == 'number' && typeof answer == 'number') {
      goOn(question, keepInRange(answer, question))
      return
    }

    if (answer != null && isAnswered(answer)) {
      goOn(question, answer)
      return
    }

    if (question.optional) {
      goOn(question, null)
      return
    }

    setProblem({ message: pickMissingWords(question, words) })
    typedField.current?.focus()
  }

  // One press answers these two, so a button would only be in the way.
  const goesOnByItself = question?.kind == 'one' || question?.kind == 'scale'
  const needsMainButton =
    goesOnByItself == false || place.isReturning || isSending || problem != null

  let mainLabel = words.next

  if (question == null) {
    mainLabel = words.start
  } else if (isLast && preview == null) {
    mainLabel = words.done
  }

  let skipButton: ReactNode = null

  if (question?.optional && isSending == false) {
    skipButton = (
      <Pressable
        accessibilityLabel={words.skip}
        accessibilityRole="button"
        style={looks.skip}
        onPress={function skip() {
          goOn(question, null)
        }}
      >
        <Text style={looks.skipWords}>{words.skip}</Text>
      </Pressable>
    )
  }

  let mainButton: ReactNode = null

  if (needsMainButton) {
    mainButton = (
      <View>
        <View accessibilityLiveRegion="polite">
          {problem != null && (
            <Text style={looks.problem}>{problem.message}</Text>
          )}
        </View>

        <ScreenButton
          isWaiting={isSending}
          label={mainLabel}
          onPress={pressMainButton}
        />
      </View>
    )
  }

  let leaveQuestion: (() => void) | undefined

  if (placeNumber > 0 || onBack != null) {
    leaveQuestion = goBack
  }

  return (
    <View style={looks.whole} onLayout={rememberScreenHeight}>
      <ScreenFrame
        action={skipButton}
        backLabel={words.back}
        footer={mainButton}
        insets={insets}
        pageId={question?.id ?? 'ready'}
        picture={
          <View style={looks.top}>
            <Progress
              label={words.progress}
              now={placeNumber}
              questions={shownQuestions}
            />

            {preview != null && (
              <PreviewRoom
                fullHeight={pickPreviewHeight(roomHeight, question == null)}
              >
                {preview(keepShownAnswers(questions, answers))}
              </PreviewRoom>
            )}
          </View>
        }
        style={style}
        onBack={leaveQuestion}
      >
        <View accessibilityLiveRegion="polite">
          <Entrance
            key={question?.id ?? 'ready'}
            preset={place.movement}
            style={looks.heading}
          >
            <Text accessibilityRole="header" style={looks.title}>
              {title}
            </Text>
            {question == null && (
              <Text style={looks.line}>{words.readyLine}</Text>
            )}
            {question?.line != null && (
              <Text style={looks.line}>{question.line}</Text>
            )}
          </Entrance>
        </View>

        {question != null && (
          <Entrance key={question.id} preset={place.movement}>
            <AnswerArea
              answer={readAnswer(question, answers)}
              autoFocus={autoFocus}
              disabled={isSending}
              isWrong={problem != null}
              question={question}
              typedField={typedField}
              words={words}
              onChange={function changeThisAnswer(answer) {
                change(question, answer)
              }}
              onChoose={function chooseThisAnswer(answer) {
                chooseAndGoOn(question, answer)
              }}
              onSend={pressMainButton}
            />
          </Entrance>
        )}
      </ScreenFrame>
    </View>
  )
}

// How far the keyboard covers the screen.
function useKeyboardHeight(): number {
  const [keyboardHeight, setKeyboardHeight] = useState(0)

  useEffect(function followKeyboard() {
    const opening = Keyboard.addListener(
      'keyboardDidShow',
      function rememberHeight({ endCoordinates }) {
        setKeyboardHeight(endCoordinates.height)
      },
    )
    const closing = Keyboard.addListener(
      'keyboardDidHide',
      function forgetHeight() {
        setKeyboardHeight(0)
      },
    )

    return function stopFollowing() {
      opening.remove()
      closing.remove()
    }
  }, [])

  return keyboardHeight
}

function findPlace(questions: readonly Question[], { id }: Question): number {
  return questions.findIndex(function hasSameId(question) {
    return question.id == id
  })
}

// A number starts at its smallest, and that is an answer too.
function readAnswer(question: Question, answers: QuestionAnswers) {
  const answer = answers[question.id]

  if (question.kind == 'number' && answer === undefined) {
    return question.smallest ?? 0
  }

  return answer
}

function pickMissingWords(question: Question, words: QuestionsWords): string {
  switch (question.kind) {
    case 'text':
      return words.textMissing
    case 'number':
      return words.numberMissing
    default:
      return words.choiceMissing
  }
}

interface AnswerAreaProps {
  question: Question
  answer: QuestionAnswer | undefined
  words: QuestionsWords
  autoFocus: boolean
  isWrong: boolean
  disabled: boolean
  typedField: Ref<TextInputInstance>
  onChange: (answer: QuestionAnswer) => void
  onChoose: (answer: QuestionAnswer) => void
  onSend: () => void
}

function AnswerArea({
  question,
  answer,
  words,
  autoFocus,
  isWrong,
  disabled,
  typedField,
  onChange,
  onChoose,
  onSend,
}: AnswerAreaProps) {
  switch (question.kind) {
    case 'one':
      return (
        <OneChoice
          choices={question.choices}
          chosenId={typeof answer == 'string' ? answer : undefined}
          disabled={disabled}
          title={question.title}
          onChoose={onChoose}
        />
      )

    case 'many':
      return (
        <ManyChoices
          choices={question.choices}
          chosenIds={Array.isArray(answer) ? answer : []}
          disabled={disabled}
          title={question.title}
          onToggle={function toggle(choiceId) {
            onChange(toggleChoice(answer, choiceId))
          }}
        />
      )

    case 'scale':
      return (
        <ScaleChoice
          chosenStep={typeof answer == 'number' ? answer : undefined}
          disabled={disabled}
          question={question}
          onChoose={onChoose}
        />
      )

    case 'number':
      return (
        <NumberAnswer
          disabled={disabled}
          lessLabel={words.less}
          moreLabel={words.more}
          number={typeof answer == 'number' ? answer : null}
          question={question}
          ref={typedField}
          onChange={onChange}
          onSend={onSend}
        />
      )

    case 'text':
      return (
        <TextAnswer
          autoFocus={autoFocus}
          disabled={disabled}
          isWrong={isWrong}
          question={question}
          ref={typedField}
          typed={typeof answer == 'string' ? answer : ''}
          onSend={onSend}
          onType={onChange}
        />
      )
  }
}

interface ProgressProps {
  questions: readonly Question[]
  now: number
  label: string
}

// One piece for every question, so a person sees one come or go.
function Progress({ questions, now, label }: ProgressProps) {
  const looks = useLooks(describeLooks)
  const shownNumber = Math.min(now + 1, questions.length)
  const spokenLabel = label
    .split('{now}')
    .join(String(shownNumber))
    .split('{all}')
    .join(String(questions.length))

  return (
    <View
      accessibilityLabel={spokenLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: questions.length, now: shownNumber }}
      accessible
      style={looks.progress}
    >
      {questions.map(function showPiece({ id }, place) {
        return (
          <View
            key={id}
            style={[looks.progressPiece, place <= now && looks.reachedPiece]}
          />
        )
      })}
    </View>
  )
}

interface PreviewRoomProps {
  fullHeight: number
  children: ReactNode
}

// Gives way when the keyboard opens, and takes the screen at the end.
function PreviewRoom({ fullHeight, children }: PreviewRoomProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [height] = useState(function createHeight() {
    return new Animated.Value(fullHeight)
  })

  useEffect(
    function growToHeight() {
      if (isMotionReduced) {
        height.setValue(fullHeight)
        return
      }

      // The height of a view can't move on the native driver.
      Animated.timing(height, {
        toValue: fullHeight,
        duration: 420 * timeScale,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: false,
      }).start()
    },
    [height, isMotionReduced, fullHeight, timeScale],
  )

  return (
    <Animated.View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[looks.preview, { height }]}
    >
      {children}
    </Animated.View>
  )
}

const CHOICE_IN_SIGHT_MILLISECONDS = 420
const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    whole: {
      flex: 1,
    },
    top: {
      gap: 20,
    },
    progress: {
      flexDirection: 'row',
      gap: 4,
    },
    progressPiece: {
      flex: 1,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: theme.border,
    },
    reachedPiece: {
      backgroundColor: theme.primary,
    },
    preview: {
      overflow: 'hidden',
    },
    heading: {
      gap: 8,
    },
    title: {
      color: theme.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    skip: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    skipWords: {
      color: theme.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    problem: {
      paddingBottom: 12,
      color: theme.destructive,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return looks
}

prepareLooks(describeLooks)
