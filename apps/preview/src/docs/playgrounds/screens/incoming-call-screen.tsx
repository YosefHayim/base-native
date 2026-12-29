import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { messagesKitParts } from '@/walks/messages-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const refuse = exampleApp.saysNo({ message: copy.busy })

export const incomingCallScreenPlayground = createPlayground({
  control: IncomingCallScreen,
  apiRows: copy.api,
  otherKitParts: messagesKitParts,
  importsByPath: { 'touchmade/incoming-call-screen': { IncomingCallScreen } },
  isScreen: true,
  start: (
    <IncomingCallScreen
      callId="noa-calls"
      note="Second call today"
      person={giveFace({ name: 'Noa Levi' })}
      onAccept={refuse}
      onCallBack={exampleApp.opensAnotherScreen}
      onClose={exampleApp.opensAnotherScreen}
      onDecline={exampleApp.opensAnotherScreen}
      onReply={exampleApp.saysYes}
      onSilence={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    onAccept: { type: 'examples', examples: listAnswers(refuse) },
    onReply: { type: 'examples', examples: listAnswers(refuse) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onCallBack: opensScreen,
    onClose: opensScreen,
    onSilence: opensScreen,
  },
  dataTypes: { person: 'CallPerson' },
})
