import { writeControlMetadata } from '@/docs/page-metadata'
import { ConversationScreenPage } from '@/pages/conversation-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Conversation screen',
    '/components/conversation-screen',
  )
}

export default function ConversationScreenRoute() {
  return <ConversationScreenPage />
}
