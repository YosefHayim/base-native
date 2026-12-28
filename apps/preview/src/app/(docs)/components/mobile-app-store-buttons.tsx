import copy from '@/copy/mobile-app-store-buttons.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MobileAppStoreButtonsPage } from '@/pages/mobile-app-store-buttons-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Mobile app store buttons',
    '/components/mobile-app-store-buttons',
    copy.description,
  )
}

export default function MobileAppStoreButtonsRoute() {
  return <MobileAppStoreButtonsPage />
}
