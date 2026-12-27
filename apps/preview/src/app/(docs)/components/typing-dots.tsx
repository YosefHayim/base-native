import { writeControlMetadata } from '@/docs/page-metadata'
import { TypingDotsPage } from '@/pages/typing-dots-page'

export function generateMetadata() {
  return writeControlMetadata('Typing dots', '/components/typing-dots')
}

export default function TypingDotsRoute() {
  return <TypingDotsPage />
}
