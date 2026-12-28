import copy from '@/copy/message-scroller.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MessageScrollerPage } from '@/pages/message-scroller-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Message scroller',
    '/components/message-scroller',
    copy.description,
  )
}

export default function MessageScrollerRoute() {
  return <MessageScrollerPage />
}
