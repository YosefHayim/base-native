import copy from '@/copy/message.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MessagePage } from '@/pages/message-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Message',
    '/components/message',
    copy.description,
  )
}

export default function MessageRoute() {
  return <MessagePage />
}
