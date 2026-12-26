import { writeControlMetadata } from '@/docs/page-metadata'
import { MessagePage } from '@/pages/message-page'

export function generateMetadata() {
  return writeControlMetadata('Message')
}

export default function MessageRoute() {
  return <MessagePage />
}
