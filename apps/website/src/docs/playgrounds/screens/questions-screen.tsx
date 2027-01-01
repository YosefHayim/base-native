import { Avatar } from 'touchmade/avatar'
import { EmailCodeScreen } from 'touchmade/email-code-screen'
import { Entrance } from 'touchmade/entrance'
import { ForgotPasswordScreen } from 'touchmade/forgot-password-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { OfflineOutbox } from 'touchmade/offline-outbox'
import { type Question, QuestionsScreen } from 'touchmade/questions-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { SignUpScreen } from 'touchmade/sign-up-screen'
import { WelcomeScreen } from 'touchmade/welcome-screen'
import copy from '@/copy/questions-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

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
  otherKitParts: [
    ...accountKitParts,
    WelcomeScreen,
    EmailCodeScreen,
    ForgotPasswordScreen,
    NewPasswordScreen,
    SignInScreen,
    SignUpScreen,
    Avatar,
    OfflineOutbox,
    Entrance,
  ],
  importsByPath: { 'touchmade/questions-screen': { QuestionsScreen } },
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
