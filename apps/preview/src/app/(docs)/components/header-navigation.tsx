import { writeControlMetadata } from '@/docs/page-metadata'
import { HeaderNavigationPage } from '@/pages/header-navigation-page'

export function generateMetadata() {
  return writeControlMetadata('Header navigation')
}

export default function HeaderNavigationRoute() {
  return <HeaderNavigationPage />
}
