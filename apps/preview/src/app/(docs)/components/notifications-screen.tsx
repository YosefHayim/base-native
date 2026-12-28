import copy from '@/copy/notifications-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NotificationsScreenPage } from '@/pages/notifications-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Notifications screen',
    '/components/notifications-screen',
    copy.description,
  )
}

export default function NotificationsScreenRoute() {
  return <NotificationsScreenPage />
}
