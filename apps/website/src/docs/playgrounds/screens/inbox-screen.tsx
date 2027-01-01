import { InboxScreen } from 'touchmade/inbox-screen'

import copy from '@/copy/inbox-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { messagesKitParts } from '@/walks/messages-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const inboxScreenPlayground = createPlayground({
  control: InboxScreen,
  apiRows: copy.api,
  otherKitParts: messagesKitParts,
  importsByPath: { 'touchmade/inbox-screen': { InboxScreen } },
  isScreen: true,
  start: (
    <InboxScreen
      conversations={[
        {
          id: 'studio',
          name: 'Studio friends',
          lastAuthor: 'Maya',
          lastMessage: 'The kiln is still warm',
          time: '09:26',
          pinned: true,
        },
        {
          id: 'noa',
          name: 'Noa Levi',
          lastMessage: 'Shall we glaze on Thursday?',
          time: '09:12',
          unreadCount: 2,
        },
        {
          id: 'lena',
          name: 'Lena Brandt',
          lastMessage: 'How much is the small vase?',
          time: 'Tue',
          draft: "It's 48, and I could keep it",
        },
        {
          id: 'daniel',
          name: 'Daniel Roth',
          lastMessage: 'Could you send me the invoice again?',
          time: 'Mon',
          unreadCount: 1,
        },
      ].map(giveFace)}
      onArchive={exampleApp.opensAnotherScreen}
      onOpen={exampleApp.opensAnotherScreen}
      onPinnedChange={exampleApp.opensAnotherScreen}
      onReadChange={exampleApp.opensAnotherScreen}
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
    onRetry: {
      type: 'examples',
      examples: listAnswers(exampleApp.saysNo({ message: copy.stillClosed })),
    },
    onArchive: opensScreen,
    onBack: opensScreen,
    onCompose: opensScreen,
    onPinnedChange: opensScreen,
    onReadChange: opensScreen,
    onUndoArchive: opensScreen,
  },
  dataTypes: { conversations: 'InboxConversation[]' },
})
