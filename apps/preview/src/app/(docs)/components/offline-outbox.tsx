import { writeControlMetadata } from '@/docs/page-metadata'
import { OfflineOutboxPage } from '@/pages/offline-outbox-page'

export function generateMetadata() {
  return writeControlMetadata('Offline outbox', '/components/offline-outbox')
}

export default function OfflineOutboxRoute() {
  return <OfflineOutboxPage />
}
