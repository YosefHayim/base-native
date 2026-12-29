import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'

import copy from '@/copy/privacy-choices-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { examplePurposes } from '@/docs/example-apps/privacy-choices-example'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const privacyChoicesScreenPlayground = createPlayground({
  control: PrivacyChoicesScreen,
  apiRows: copy.api,
  otherKitParts: accountKitParts,
  importsByPath: {
    'touchmade/privacy-choices-screen': { PrivacyChoicesScreen },
  },
  isScreen: true,
  start: (
    <PrivacyChoicesScreen
      purposes={examplePurposes}
      onSave={exampleApp.saysYes}
    />
  ),
  leavesOut: ['locale', 'savedIds'],
  kinds: {
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    savedOn: {
      type: 'examples',
      examples: {
        [copy.playground.never]: undefined,
        [copy.playground.before]: new Date(copy.savedOn),
      },
    },
    onSave: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.saveRefused })),
    },
    onRetry: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.stillClosed })),
    },
    onBack: opensScreen,
    onDone: opensScreen,
    onPolicy: opensScreen,
  },
  dataTypes: { purposes: 'PrivacyPurpose[]' },
})
