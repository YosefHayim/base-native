import { UnlockScreen } from 'touchmade/unlock-screen'

import copy from '@/copy/unlock-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const refusePin = exampleApp.saysNo({ message: copy.wrongPin })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const unlockScreenPlayground = createPlayground({
  control: UnlockScreen,
  apiRows: copy.api,
  otherKitParts: accountKitParts,
  importsByPath: { 'touchmade/unlock-screen': { UnlockScreen } },
  isScreen: true,
  start: (
    <UnlockScreen
      kind="pin"
      person={giveFace({ name: copy.person })}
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
  dataTypes: { person: 'UnlockPerson' },
})
