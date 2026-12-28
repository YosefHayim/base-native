import copy from '@/copy/typing-dots.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TypingDotsPage } from '@/pages/typing-dots-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Typing dots',
    '/components/typing-dots',
    copy.description,
  )
}

export default function TypingDotsRoute() {
  return <TypingDotsPage />
}
