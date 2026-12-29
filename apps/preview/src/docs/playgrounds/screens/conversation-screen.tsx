import { ConversationScreen } from 'touchmade/conversation-screen'

import copy from '@/copy/conversation-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { messagesKitParts } from '@/walks/messages-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const refuse = exampleApp.saysNo({ message: copy.stillClosed })

export const conversationScreenPlayground = createPlayground({
  control: ConversationScreen,
  apiRows: copy.api,
  otherKitParts: messagesKitParts,
  importsByPath: { 'touchmade/conversation-screen': { ConversationScreen } },
  isScreen: true,
  start: (
    <ConversationScreen
      conversationId="noa"
      messages={[
        {
          id: 'blue',
          text: 'Your blue bowls came out beautifully',
          day: 'Today',
          time: '08:58',
          mine: true,
        },
        {
          id: 'all-ten',
          text: 'All ten? None of them cracked?',
          day: 'Today',
          time: '09:04',
        },
        {
          id: 'nine',
          text: 'Nine. The tenth is now a very good pen holder.',
          day: 'Today',
          time: '09:06',
          mine: true,
          answerTo: 'all-ten',
          status: 'read',
        },
        {
          id: 'thursday',
          text: 'Shall we glaze the others on Thursday?',
          day: 'Today',
          time: '09:12',
        },
      ]}
      person={giveFace({ name: 'Noa Levi', line: 'Online' })}
      onSend={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onRetry: { type: 'examples', examples: listAnswers(refuse) },
    onLoadEarlier: { type: 'examples', examples: listAnswers(refuse) },
    onAttach: opensScreen,
    onBack: opensScreen,
    onCall: opensScreen,
    onCopy: opensScreen,
    onDraftChange: opensScreen,
    onOpenPerson: opensScreen,
    onRemoveFile: opensScreen,
    onResend: opensScreen,
    onVideoCall: opensScreen,
  },
  dataTypes: {
    messages: 'ConversationMessage[]',
    person: 'ConversationPerson',
  },
})
