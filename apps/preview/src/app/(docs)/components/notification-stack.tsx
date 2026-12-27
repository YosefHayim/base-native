import { writeControlMetadata } from '@/docs/page-metadata'
import { NotificationStackPage } from '@/pages/notification-stack-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Notification stack',
    '/components/notification-stack',
  )
}

export default function NotificationStackRoute() {
  return <NotificationStackPage />
}
