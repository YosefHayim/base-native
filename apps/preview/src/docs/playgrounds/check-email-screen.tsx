import { CheckEmailScreen } from 'base-native/check-email-screen'

import copy from '@/copy/check-email-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseLink = exampleApp.saysNo({ message: copy.tooOften })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const checkEmailScreenPlayground = createPlayground({
  control: CheckEmailScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/check-email-screen': { CheckEmailScreen } },
  isScreen: true,
  start: (
    <CheckEmailScreen
      email={copy.email}
      mail={copy.mail}
      resendSeconds={5}
      onChangeEmail={exampleApp.opensAnotherScreen}
      onOpenMail={exampleApp.opensAnotherScreen}
      onResend={exampleApp.saysYes}
    />
  ),
  // A wrong language name would break the screen.
  leavesOut: ['locale'],
  kinds: {
    resendSeconds: { type: 'number', least: 1, most: 60, step: 1 },
    onResend: { type: 'examples', examples: listAnswers(refuseLink) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onOpenMail: opensScreen,
    onChangeEmail: opensScreen,
    onBack: opensScreen,
  },
})
