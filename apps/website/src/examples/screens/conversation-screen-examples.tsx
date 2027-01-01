import { ConversationScreen } from 'touchmade/conversation-screen'

import copy from '@/copy/conversation-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import {
  ConversationExample,
  exampleGroupMessages,
  noa,
} from '@/docs/example-apps/conversation-example'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const answerThursday: ScreenStep[] = [
  { press: 'Noa Levi, 09:12: Shall we glaze the others on Thursday?' },
  { press: 'Answer' },
]

const { states } = copy

export function ConversationScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={states.unreadLine} name={states.unread}>
        <ConversationExample firstUnreadId="thursday" />
      </ScreenState>
      <ScreenState
        line={states.answerLine}
        name={states.answer}
        steps={answerThursday}
      >
        <ConversationExample defaultDraft={copy.draft} />
      </ScreenState>
      <ScreenState line={states.failedLine} name={states.failed}>
        <ConversationExample hasFailed={true} />
      </ScreenState>
      <ScreenState line={states.groupLine} name={states.group}>
        <ConversationScreen
          conversationId="studio"
          group={true}
          messages={exampleGroupMessages}
          person={{ name: copy.group, line: copy.groupLine }}
          onBack={exampleApp.opensAnotherScreen}
          onSend={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.offlineLine} name={states.offline}>
        <ConversationExample defaultDraft={copy.draft} status="offline" />
      </ScreenState>
      <ScreenState line={states.loadingLine} name={states.loading}>
        <ConversationExample status="loading" />
      </ScreenState>
      <ScreenState line={states.brokenLine} name={states.broken}>
        <ConversationExample defaultDraft={copy.draft} status="failed" />
      </ScreenState>
      <ScreenState line={states.emptyLine} name={states.empty}>
        <ConversationScreen
          conversationId="noa"
          messages={[]}
          person={noa}
          onBack={exampleApp.opensAnotherScreen}
          onSend={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
