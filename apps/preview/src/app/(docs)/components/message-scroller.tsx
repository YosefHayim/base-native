import { writeControlMetadata } from '@/docs/page-metadata'
import { MessageScrollerPage } from '@/pages/message-scroller-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Message scroller',
    '/components/message-scroller',
  )
}

export default function MessageScrollerRoute() {
  return <MessageScrollerPage />
}
