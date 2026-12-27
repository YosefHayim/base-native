import { writeControlMetadata } from '@/docs/page-metadata'
import { MobileAppStoreButtonsPage } from '@/pages/mobile-app-store-buttons-page'

export function generateMetadata() {
  return writeControlMetadata(
    'App store buttons',
    '/components/mobile-app-store-buttons',
  )
}

export default function MobileAppStoreButtonsRoute() {
  return <MobileAppStoreButtonsPage />
}
