import { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  BackHandler,
  Keyboard,
  Platform,
  type TextInputInstance,
} from 'react-native'

import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import {
  findFirstOpenQuestion,
  isAnswered,
  keepInRange,
  keepShownAnswers,
  listShownQuestions,
  type Question,
  type QuestionAnswer,
  type QuestionAnswers,
} from './questions-screen-rules'
import type { QuestionsWords } from './questions-screen-words'

// Where the person is. Without a question, they look at the finished preview.
interface Place {
  question: Question | undefined
  isReturning: boolean
  movement: 'none' | 'slide-start' | 'slide-end'
}

interface QuestionsFlowOptions {
  questions: readonly Question[]
  defaultAnswers: QuestionAnswers
  hasPreview: boolean
  words: QuestionsWords
  onAnswer: ((answers: QuestionAnswers) => void) | undefined
  onDone: (answers: QuestionAnswers) => ScreenAnswer | Promise<ScreenAnswer>
  onBack: (() => void) | undefined
}

const CHOICE_IN_SIGHT_MILLISECONDS = 420

// The answers, the question in sight, and how a person gets from one to the next.
export function useQuestionsFlow({
  questions,
  defaultAnswers,
  hasPreview,
  words,
  onAnswer,
  onDone,
  onBack,
}: QuestionsFlowOptions) {
  const [answers, setAnswers] = useState(defaultAnswers)
  const [place, setPlace] = useState<Place>(findStart)
  const typedField = useRef<TextInputInstance>(null)
  const goOnTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const shownQuestions = listShownQuestions(questions, answers)
  const { question } = place
  const title = question?.title ?? words.ready
  let placeNumber = shownQuestions.length
  let answer: QuestionAnswer | undefined

  if (question != null) {
    placeNumber = findPlace(shownQuestions, question)
    answer = readAnswer(question, answers)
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
    if (openQuestion == null && hasPreview == false) {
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
  function goOn(answeredQuestion: Question, givenAnswer: QuestionAnswer) {
    const nextAnswers = { ...answers, [answeredQuestion.id]: givenAnswer }
    const nextQuestions = listShownQuestions(questions, nextAnswers)
    const nextQuestion =
      nextQuestions[findPlace(nextQuestions, answeredQuestion) + 1]

    setAnswers(nextAnswers)
    onAnswer?.(keepShownAnswers(questions, nextAnswers))

    if (nextQuestion == null && hasPreview == false) {
      finish(nextAnswers)
      return
    }

    goTo(nextQuestion, 'slide-end')
  }

  function change(newAnswer: QuestionAnswer) {
    if (question == null) {
      return
    }

    clearProblem()
    setAnswers({ ...answers, [question.id]: newAnswer })
  }

  // One press is the whole answer. The short wait shows what was pressed.
  function chooseAndGoOn(chosenAnswer: QuestionAnswer) {
    if (question == null) {
      return
    }

    change(chosenAnswer)
    clearTimeout(goOnTimer.current)

    goOnTimer.current = setTimeout(function goOnByItself() {
      goOn(question, chosenAnswer)
    }, CHOICE_IN_SIGHT_MILLISECONDS)
  }

  function pressMainButton() {
    if (question == null) {
      finish(answers)
      return
    }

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
  } else if (isLast && hasPreview == false) {
    mainLabel = words.done
  }

  let skip: (() => void) | undefined

  if (question?.optional && isSending == false) {
    skip = function skipQuestion() {
      goOn(question, null)
    }
  }

  let leaveQuestion: (() => void) | undefined

  if (placeNumber > 0 || onBack != null) {
    leaveQuestion = goBack
  }

  return {
    question,
    answer,
    title,
    movement: place.movement,
    shownQuestions,
    shownAnswers: keepShownAnswers(questions, answers),
    placeNumber,
    typedField,
    isSending,
    problem,
    needsMainButton,
    mainLabel,
    skip,
    leaveQuestion,
    change,
    chooseAndGoOn,
    pressMainButton,
  }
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
