import { describe, expect, test } from 'vitest'

import { listAskedComponents, readCopies } from './asked-components'

const asked = listAskedComponents()

function writesDownWhereItWasAsked() {
  for (const { name, questions } of asked) {
    for (const { source } of questions) {
      expect(source.startsWith('https://'), name).toBe(true)
    }
  }
}

function neverRepeats() {
  const questions = asked.flatMap(function listQuestions(component) {
    return component.questions
  })
  const usualAnswers = readCopies().flatMap(function listUsualAnswers({
    copy,
  }) {
    const { goodFor, betterElsewhere, realData } = copy.answers ?? {}

    return [goodFor, betterElsewhere, realData].filter(
      function isWritten(answer) {
        return answer != null
      },
    )
  })
  const answers = questions.map(function readAnswer(question) {
    return question.answer
  })
  const titles = questions.map(function readTitle(question) {
    return question.question
  })
  const allAnswers = [...usualAnswers, ...answers]

  expect(answers.length).toBeGreaterThan(0)
  expect(new Set(allAnswers).size).toBe(allAnswers.length)
  expect(new Set(titles).size).toBe(titles.length)
}

function describeQuestions() {
  test(
    'every question has the address where somebody asked it',
    writesDownWhereItWasAsked,
  )
  test('no question and no answer stands on two pages', neverRepeats)
}

describe('the questions about a component', describeQuestions)
