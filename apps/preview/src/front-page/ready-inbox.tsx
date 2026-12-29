import { InboxScreen, type InboxStatus } from 'touchmade/inbox-screen'

import { exampleApp } from '@/docs/example-apps/example-app'
import { exampleConversations } from '@/docs/example-apps/inbox-example'

export interface ReadyInboxProps {
  status: InboxStatus
  isEmpty: boolean
}

export function ReadyInbox({ status, isEmpty }: ReadyInboxProps) {
  return (
    <InboxScreen
      conversations={pickConversations(isEmpty)}
      status={status}
      onCompose={exampleApp.opensAnotherScreen}
      onOpen={exampleApp.opensAnotherScreen}
    />
  )
}

function pickConversations(isEmpty: boolean) {
  if (isEmpty) {
    return []
  }

  return exampleConversations
}
