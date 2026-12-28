import copy from '@/copy/notification-stack.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NotificationStackPage } from '@/pages/notification-stack-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Notification stack',
    '/components/notification-stack',
    copy.description,
  )
}

export default function NotificationStackRoute() {
  return <NotificationStackPage />
}
