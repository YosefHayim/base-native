import { describe, expect, test } from 'vitest'

import {
  pickFaqQuestions,
  pickNextFaqKey,
  type FaqQuestion,
} from './marketing-faq-pages'

const questions: readonly FaqQuestion[] = [
  {
    id: 'setup-name',
    category: 'setup',
    question: 'How do I name a workspace?',
    answer: 'Choose a name on the welcome screen.',
  },
  {
    id: 'billing-receipt',
    category: 'billing',
    question: 'Can I download a receipt?',
    answer: 'Receipts live in payment history.',
  },
  {
    id: 'security-export',
    category: 'security',
    question: 'Can I export my work?',
    answer: 'Owners can export projects from settings.',
  },
]

function readId(question: FaqQuestion) {
  return question.id
}

function showsEveryQuestionWhenNoFilterIsSet() {
  const shownQuestions = pickFaqQuestions(questions, '', 'all')

  expect(shownQuestions.map(readId)).toEqual([
    'setup-name',
    'billing-receipt',
    'security-export',
  ])
}

function keepsOnlyQuestionsInTheChosenCategory() {
  const shownQuestions = pickFaqQuestions(questions, '', 'billing')

  expect(shownQuestions.map(readId)).toEqual(['billing-receipt'])
}

function findsAQuestionByWordAndLetterCase() {
  const shownQuestions = pickFaqQuestions(questions, 'RECEIPT', 'all')

  expect(shownQuestions.map(readId)).toEqual(['billing-receipt'])
}

function findsAQuestionByWordsInItsAnswer() {
  const shownQuestions = pickFaqQuestions(questions, 'payment history', 'all')

  expect(shownQuestions.map(readId)).toEqual(['billing-receipt'])
}

function returnsNoQuestionsWhenNothingMatches() {
  const shownQuestions = pickFaqQuestions(questions, 'unknown', 'all')

  expect(shownQuestions).toEqual([])
}

function keepsTheCategoryFilterWhenSearching() {
  const shownQuestions = pickFaqQuestions(questions, 'export', 'billing')

  expect(shownQuestions).toEqual([])
}

describe('pickFaqQuestions', function describePickFaqQuestions() {
  test(
    'shows every question when no filter is set',
    showsEveryQuestionWhenNoFilterIsSet,
  )
  test(
    'keeps only questions in the chosen category',
    keepsOnlyQuestionsInTheChosenCategory,
  )
  test(
    'finds a question by word and letter case',
    findsAQuestionByWordAndLetterCase,
  )
  test(
    'finds a question by words in its answer',
    findsAQuestionByWordsInItsAnswer,
  )
  test(
    'returns no questions when nothing matches',
    returnsNoQuestionsWhenNothingMatches,
  )
  test(
    'keeps the category filter when searching',
    keepsTheCategoryFilterWhenSearching,
  )
})

function opensAPressedQuestionWhenNoneIsOpen() {
  expect(pickNextFaqKey(null, 'setup-name')).toBe('setup-name')
}

function closesThePressedQuestionWhenItIsOpen() {
  expect(pickNextFaqKey('setup-name', 'setup-name')).toBe(null)
}

function movesTheOpenQuestionToThePressedOne() {
  const nextKey = pickNextFaqKey('setup-name', 'billing-receipt')

  expect(nextKey).toBe('billing-receipt')
}

describe('pickNextFaqKey', function describePickNextFaqKey() {
  test(
    'opens a pressed question when none is open',
    opensAPressedQuestionWhenNoneIsOpen,
  )
  test(
    'closes the pressed question when it is open',
    closesThePressedQuestionWhenItIsOpen,
  )
  test(
    'moves the open question to the pressed one',
    movesTheOpenQuestionToThePressedOne,
  )
})
