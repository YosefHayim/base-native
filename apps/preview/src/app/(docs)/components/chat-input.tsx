import copy from '@/copy/chat-input.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ChatInputPage } from '@/pages/chat-input-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Chat input',
    '/components/chat-input',
    copy.description,
  )
}

export default function ChatInputRoute() {
  return <ChatInputPage />
}
