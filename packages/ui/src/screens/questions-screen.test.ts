import { describe, expect, test } from 'vitest'

import {
  findFirstOpenQuestion,
  isAnswered,
  keepInRange,
  keepShownAnswers,
  listShownQuestions,
  type NumberQuestion,
  type Question,
  type QuestionAnswers,
  readTypedNumber,
  toggleChoice,
} from './questions-screen-rules'

function hasATeam({ people }: QuestionAnswers) {
  return Number(people) > 1
}

function hasATeamName({ team }: QuestionAnswers) {
  return isAnswered(team)
}

const people: NumberQuestion = {
  id: 'people',
  kind: 'number',
  title: 'How many are you?',
  smallest: 1,
  largest: 500,
}

const questions: Question[] = [
  people,
  { id: 'team', kind: 'text', title: 'Team name?', showWhen: hasATeam },
  { id: 'logo', kind: 'text', title: 'Logo?', showWhen: hasATeamName },
  { id: 'tools', kind: 'many', title: 'What do you use?', choices: [] },
]

function listShownIds(answers: QuestionAnswers) {
  return listShownQuestions(questions, answers).map(function readId({ id }) {
    return id
  })
}

function asksOnlyWhatFits() {
  expect(listShownIds({ people: 1 })).toEqual(['people', 'tools'])
  expect(listShownIds({ people: 8 })).toEqual(['people', 'team', 'tools'])
}

function ignoresAnswersOfDroppedQuestions() {
  const answers = { people: 1, team: 'Clay & Co' }

  expect(listShownIds(answers)).toEqual(['people', 'tools'])
  expect(keepShownAnswers(questions, answers)).toEqual({ people: 1 })
}

function givesTheAppTidyWordsAndSkips() {
  const answers = { people: 8, team: ' Clay & Co ', logo: null }

  expect(keepShownAnswers(questions, answers)).toEqual({
    people: 8,
    team: 'Clay & Co',
    logo: null,
  })
}

function comesBackToTheFirstOpenQuestion() {
  expect(findFirstOpenQuestion(questions, {})?.id).toBe('people')
  expect(findFirstOpenQuestion(questions, { people: 8 })?.id).toBe('team')
}

function neverAsksASkippedQuestionAgain() {
  const answers = { people: 8, team: null }

  expect(findFirstOpenQuestion(questions, answers)?.id).toBe('tools')
}

function hasNothingToAskWhenAllIsAnswered() {
  const answers = { people: 1, tools: ['calendar'] }

  expect(findFirstOpenQuestion(questions, answers)).toBeUndefined()
}

function knowsWhenSomethingWasAnswered() {
  expect(isAnswered(0)).toBe(true)
  expect(isAnswered('Clay')).toBe(true)
  expect(isAnswered('  ')).toBe(false)
  expect(isAnswered([])).toBe(false)
  expect(isAnswered(null)).toBe(false)
}

function addsAndRemovesAChoice() {
  expect(toggleChoice(undefined, 'owner')).toEqual(['owner'])
  expect(toggleChoice(['owner'], 'price')).toEqual(['owner', 'price'])
  expect(toggleChoice(['owner', 'price'], 'owner')).toEqual(['price'])
}

function readsAndLimitsANumber() {
  expect(readTypedNumber('12 people')).toBe(12)
  expect(readTypedNumber('')).toBeNull()
  expect(keepInRange(0, people)).toBe(1)
  expect(keepInRange(900, people)).toBe(500)
}

describe('the questions at the start of an app', function describeQuestions() {
  test('asks only the questions that fit the answers', asksOnlyWhatFits)
  test(
    'an answer to a dropped question counts for nothing',
    ignoresAnswersOfDroppedQuestions,
  )
  test(
    'the app gets words without spaces around them, and skips as null',
    givesTheAppTidyWordsAndSkips,
  )
  test(
    'a person who returns goes on at the first open question',
    comesBackToTheFirstOpenQuestion,
  )
  test('a skipped question is not asked again', neverAsksASkippedQuestionAgain)
  test(
    'nothing is asked when all is answered',
    hasNothingToAskWhenAllIsAnswered,
  )
  test('blank words are not an answer, zero is', knowsWhenSomethingWasAnswered)
  test('a second press takes a choice back', addsAndRemovesAChoice)
  test('a number stays inside its limits', readsAndLimitsANumber)
})
