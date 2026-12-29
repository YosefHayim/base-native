import { InviteScreen } from 'touchmade/invite-screen'

import copy from '@/copy/invite-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const refuseShare = exampleApp.saysNo({ message: copy.cannotShare })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const inviteScreenPlayground = createPlayground({
  control: InviteScreen,
  apiRows: copy.api,
  otherKitParts: accountKitParts,
  importsByPath: { 'touchmade/invite-screen': { InviteScreen } },
  isScreen: true,
  start: (
    <InviteScreen
      code={copy.code}
      friends={copy.friends}
      link={copy.link}
      person={giveFace({ name: copy.person })}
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
  dataTypes: { person: 'InviteGuest' },
})
