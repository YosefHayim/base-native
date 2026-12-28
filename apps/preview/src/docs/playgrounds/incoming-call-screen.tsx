import { IncomingCallScreen } from 'touchmade/incoming-call-screen'

import copy from '@/copy/incoming-call-screen.json'
import en from '@/en.json'

import { messagesKitParts } from '@/walks/messages-kit-parts'
import { exampleApp, listAnswers } from '../example-app'
import { giveFace } from '../example-people'
import { createPlayground } from '../playground-section/playground'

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
