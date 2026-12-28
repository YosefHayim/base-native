import copy from '@/copy/navigation-menu.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NavigationMenuPage } from '@/pages/navigation-menu-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Navigation menu',
    '/components/navigation-menu',
    copy.description,
  )
}

export default function NavigationMenuRoute() {
  return <NavigationMenuPage />
}
