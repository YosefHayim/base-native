import { writeControlMetadata } from '@/docs/page-metadata'
import { HeaderNavigationPage } from '@/pages/header-navigation-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Header navigation',
    '/components/header-navigation',
  )
}

export default function HeaderNavigationRoute() {
  return <HeaderNavigationPage />
}
