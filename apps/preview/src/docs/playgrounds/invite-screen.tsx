import { InviteScreen } from 'base-native/invite-screen'

import copy from '@/copy/invite-screen.json'
import en from '@/en.json'

import { exampleApp, listAnswers } from '../example-app'
import { createPlayground } from '../playground-section/playground'

const refuseShare = exampleApp.saysNo({ message: copy.cannotShare })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const inviteScreenPlayground = createPlayground({
  control: InviteScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/invite-screen': { InviteScreen } },
  isScreen: true,
  start: (
    <InviteScreen
      code={copy.code}
      friends={copy.friends}
      link={copy.link}
      person={{ name: copy.person }}
      onShare={exampleApp.saysYes}
    />
  ),
  kinds: {
    onShare: { type: 'examples', examples: listAnswers(refuseShare) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onBack: opensScreen,
  },
})
