import { writeControlMetadata } from '@/docs/page-metadata'
import { ChatInputPage } from '@/pages/chat-input-page'

export function generateMetadata() {
  return writeControlMetadata('Chat input')
}

export default function ChatInputRoute() {
  return <ChatInputPage />
}
