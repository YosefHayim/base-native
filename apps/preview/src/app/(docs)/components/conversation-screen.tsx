import { writeControlMetadata } from '@/docs/page-metadata'
import { ConversationScreenPage } from '@/pages/conversation-screen-page'

export function generateMetadata() {
  return writeControlMetadata('Conversation screen')
}

export default function ConversationScreenRoute() {
  return <ConversationScreenPage />
}
