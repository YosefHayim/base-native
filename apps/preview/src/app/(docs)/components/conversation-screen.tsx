import copy from '@/copy/conversation-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ConversationScreenPage } from '@/pages/conversation-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Conversation screen',
    '/components/conversation-screen',
    copy.description,
  )
}

export default function ConversationScreenRoute() {
  return <ConversationScreenPage />
}
