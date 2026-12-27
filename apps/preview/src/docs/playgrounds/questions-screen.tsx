import { type Question, QuestionsScreen } from 'base-native/questions-screen'

import copy from '@/copy/questions-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseAnswers = exampleApp.saysNo({ message: copy.refused })

const words = copy.plainQuestions

const questions: Question[] = [
  {
    id: 'goal',
    kind: 'one',
    title: words.goalTitle,
    choices: words.goals,
  },
  {
    id: 'days',
    kind: 'number',
    title: words.daysTitle,
    line: words.daysLine,
    smallest: 1,
    largest: 7,
  },
  {
    id: 'name',
    kind: 'text',
    title: words.nameTitle,
    example: words.nameExample,
    optional: true,
  },
]

export const questionsScreenPlayground = createPlayground({
  control: QuestionsScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/questions-screen': { QuestionsScreen } },
  isScreen: true,
  start: <QuestionsScreen questions={questions} onDone={exampleApp.saysYes} />,
  leavesOut: ['autoFocus'],
  kinds: {
    onDone: { type: 'examples', examples: listAnswers(refuseAnswers) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
  dataTypes: { questions: 'Question[]' },
})
