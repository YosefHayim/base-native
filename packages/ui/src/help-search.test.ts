import { expect, test } from 'vitest'

import {
  findQuestions,
  findSentence,
  groupByTopic,
  type HelpQuestion,
  markFoundWords,
} from './help-search'

const cancelClass: HelpQuestion = {
  id: 'cancel',
  topic: 'Classes',
  question: 'How do I cancel a class?',
  answer: 'Open the class and press Cancel. You get your money back.',
  otherWords: ['refund'],
}

const lateForClass: HelpQuestion = {
  id: 'late',
  topic: 'Classes',
  question: 'What if I come late?',
  answer: 'We wait 15 minutes. After that we cancel your place.',
}

const cloudyGlaze: HelpQuestion = {
  id: 'glaze',
  question: 'Why is my glaze cloudy?',
  answer: 'It was too thick.',
}

const questions = [lateForClass, cancelClass, cloudyGlaze]

test('a question with the words comes before an answer with them', function rankQuestionFirst() {
  expect(findQuestions(questions, 'cancel')).toEqual([
    cancelClass,
    lateForClass,
  ])
})

test('every typed word has to be there, in any order and any case', function matchAllWords() {
  expect(findQuestions(questions, ' Money CLASS ')).toEqual([cancelClass])
  expect(findQuestions(questions, 'cancel glaze')).toEqual([])
})

test('finds a question by another word for it', function matchOtherWords() {
  expect(findQuestions(questions, 'refund')).toEqual([cancelClass])
})

test('questions of one topic stand together', function groupTopics() {
  expect(groupByTopic([lateForClass, cloudyGlaze, cancelClass])).toEqual([
    { name: 'Classes', questions: [lateForClass, cancelClass] },
    { name: null, questions: [cloudyGlaze] },
  ])
})

test('shows the sentence with the words only when the question lacks them', function explainFind() {
  expect(findSentence(lateForClass, 'cancel')).toBe(
    'After that we cancel your place.',
  )
  expect(findSentence(cancelClass, 'cancel')).toBeNull()
  expect(findSentence(cancelClass, '')).toBeNull()
})

test('the typed words stand out, and no letter is lost', function markWords() {
  expect(markFoundWords('Cancel a class', 'class can')).toEqual([
    { start: 0, text: 'Can', isFound: true },
    { start: 3, text: 'cel a ', isFound: false },
    { start: 9, text: 'class', isFound: true },
  ])
  expect(markFoundWords('Cancel a class', '')).toEqual([
    { start: 0, text: 'Cancel a class', isFound: false },
  ])
})
