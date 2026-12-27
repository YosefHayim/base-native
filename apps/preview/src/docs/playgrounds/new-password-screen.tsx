import { NewPasswordScreen } from 'base-native/new-password-screen'

import copy from '@/copy/new-password-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseUsedPassword = exampleApp.saysNo({
  field: 'password',
  message: copy.usedBefore,
})

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const newPasswordScreenPlayground = createPlayground({
  control: NewPasswordScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/new-password-screen': { NewPasswordScreen } },
  isScreen: true,
  start: (
    <NewPasswordScreen
      autoFocus={false}
      onBack={exampleApp.opensAnotherScreen}
      onDone={exampleApp.opensAnotherScreen}
      onSave={exampleApp.saysYes}
    />
  ),
  leavesOut: ['autoFocus'],
  kinds: {
    onSave: { type: 'examples', examples: listAnswers(refuseUsedPassword) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.germanWords,
      },
    },
    onDone: opensScreen,
    onBack: opensScreen,
  },
})
