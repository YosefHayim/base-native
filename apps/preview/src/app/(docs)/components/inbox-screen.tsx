import copy from '@/copy/inbox-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { InboxScreenPage } from '@/pages/inbox-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Inbox screen',
    '/components/inbox-screen',
    copy.description,
  )
}

export default function InboxScreenRoute() {
  return <InboxScreenPage />
}
