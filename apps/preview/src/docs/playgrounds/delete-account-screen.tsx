import { DeleteAccountScreen } from 'base-native/delete-account-screen'

import copy from '@/copy/delete-account-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseDelete = exampleApp.saysNo({ message: copy.problem })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const deleteAccountScreenPlayground = createPlayground({
  control: DeleteAccountScreen,
  apiRows: copy.api,
  importsByPath: {
    'base-native/delete-account-screen': { DeleteAccountScreen },
  },
  isScreen: true,
  start: (
    <DeleteAccountScreen
      losses={copy.losses}
      reasons={copy.otherReasons}
      onDelete={exampleApp.saysYes}
      onExport={exampleApp.opensAnotherScreen}
    />
  ),
  // A wrong language name would break the screen.
  leavesOut: ['locale'],
  kinds: {
    onDelete: { type: 'examples', examples: listAnswers(refuseDelete) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onExport: opensScreen,
    onDone: opensScreen,
    onBack: opensScreen,
  },
})
