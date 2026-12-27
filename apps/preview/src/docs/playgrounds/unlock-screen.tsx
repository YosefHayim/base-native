import { UnlockScreen } from 'base-native/unlock-screen'

import copy from '@/copy/unlock-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refusePin = exampleApp.saysNo({ message: copy.wrongPin })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const unlockScreenPlayground = createPlayground({
  control: UnlockScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/unlock-screen': { UnlockScreen } },
  isScreen: true,
  start: (
    <UnlockScreen
      kind="pin"
      person={{ name: copy.person }}
      onNotMe={exampleApp.opensAnotherScreen}
      onUnlock={refusePin}
      onUsePassword={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onUnlock: { type: 'examples', examples: listAnswers(refusePin) },
    pinLength: { type: 'number', least: 4, most: 8, step: 1 },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onUsePassword: opensScreen,
    onNotMe: opensScreen,
  },
})
