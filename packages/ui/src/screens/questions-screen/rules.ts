import type { ReactNode } from 'react'
import { keepBetween } from '../../device/keep-between'

// An id of a choice, the ids of many choices, typed words or a number.
// Null is a question the person chose to skip.
export type QuestionAnswer = string | readonly string[] | number | null

// The answers by question id. A question that wasn't asked yet isn't in it.
export type QuestionAnswers = Readonly<Record<string, QuestionAnswer>>

export interface QuestionChoice {
  id: string
  label: string
  line?: string
  sign?: ReactNode
}

interface QuestionStart {
  id: string
  title: string
  line?: string
  // Puts Skip at the top of the screen.
  optional?: boolean
  // Reads the answers so far, so one answer can add or drop a later question.
  showWhen?: (answers: QuestionAnswers) => boolean
}

export interface ChoiceQuestion extends QuestionStart {
  kind: 'one' | 'many'
  choices: readonly QuestionChoice[]
}

export interface TextQuestion extends QuestionStart {
  kind: 'text'
  example?: string
  autoComplete?: 'name' | 'given-name' | 'organization' | 'off'
}

export interface NumberQuestion extends QuestionStart {
  kind: 'number'
  smallest?: number
  largest?: number
}

export interface ScaleQuestion extends QuestionStart {
  kind: 'scale'
  steps?: number
  lowLabel?: string
  highLabel?: string
}

export type Question =
  ChoiceQuestion | TextQuestion | NumberQuestion | ScaleQuestion

// An answer to a dropped question counts for nothing: it can't add others.
export function listShownQuestions(
  questions: readonly Question[],
  answers: QuestionAnswers,
): Question[] {
  const shownQuestions: Question[] = []
  const shownAnswers: Record<string, QuestionAnswer> = {}

  for (const question of questions) {
    const isShown = question.showWhen?.(shownAnswers) ?? true

    if (isShown == false) {
      continue
    }

    shownQuestions.push(question)

    const answer = answers[question.id]

    if (answer !== undefined) {
      shownAnswers[question.id] = answer
    }
  }

  return shownQuestions
}

// What the app gets: only answers to questions the person really sees.
export function keepShownAnswers(
  questions: readonly Question[],
  answers: QuestionAnswers,
): QuestionAnswers {
  const shownAnswers: Record<string, QuestionAnswer> = {}

  for (const question of listShownQuestions(questions, answers)) {
    const answer = answers[question.id]

    if (answer !== undefined) {
      shownAnswers[question.id] = tidyAnswer(answer)
    }
  }

  return shownAnswers
}

function tidyAnswer(answer: QuestionAnswer): QuestionAnswer {
  if (typeof answer == 'string') {
    return answer.trim()
  }

  return answer
}

export function isAnswered(answer: QuestionAnswer | undefined): boolean {
  if (answer == null) {
    return false
  }

  if (typeof answer == 'number') {
    return true
  }

  if (typeof answer == 'string') {
    return answer.trim() != ''
  }

  return answer.length > 0
}

// Somebody who closed the app comes back to the first question without an
// answer. A skipped one was answered with "no".
export function findFirstOpenQuestion(
  questions: readonly Question[],
  answers: QuestionAnswers,
): Question | undefined {
  const shownQuestions = listShownQuestions(questions, answers)

  return shownQuestions.find(function isOpen({ id }) {
    const answer = answers[id]
    // Null is skipped, undefined was never asked, so == would mix them up.
    const wasSkipped = answer === null

    return wasSkipped == false && isAnswered(answer) == false
  })
}

export function toggleChoice(
  answer: QuestionAnswer | undefined,
  choiceId: string,
): readonly string[] {
  if (answer == null || typeof answer != 'object') {
    return [choiceId]
  }

  if (answer.includes(choiceId)) {
    return answer.filter(function isOther(chosenId) {
      return chosenId != choiceId
    })
  }

  return [...answer, choiceId]
}

export function keepInRange(
  wantedNumber: number,
  { smallest = 0, largest = 9999 }: NumberQuestion,
): number {
  const most = Math.max(smallest, largest)

  return keepBetween(wantedNumber, smallest, most)
}

// Reads what somebody types into a number: anything but a digit is left out.
export function readTypedNumber(typed: string): number | null {
  const digits = typed.split('').filter(function isDigit(letter) {
    return letter >= '0' && letter <= '9'
  })

  if (digits.length == 0) {
    return null
  }

  return Number(digits.join(''))
}

const TALLEST_PREVIEW = 460
// The title, the line and the button of the last page.
const LAST_PAGE_REST = 380

// The largest room for the live picture that leaves the question in sight.
// None on a small phone with an open keyboard.
export function pickPreviewHeight(
  roomHeight: number,
  isFinished: boolean,
): number {
  if (isFinished) {
    return Math.min(roomHeight - LAST_PAGE_REST, TALLEST_PREVIEW)
  }

  if (roomHeight >= 780) {
    return 208
  }

  if (roomHeight >= 640) {
    return 148
  }

  if (roomHeight >= 480) {
    return 112
  }

  return 0
}
