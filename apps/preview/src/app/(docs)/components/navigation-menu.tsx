import { writeControlMetadata } from '@/docs/page-metadata'
import { NavigationMenuPage } from '@/pages/navigation-menu-page'

export function generateMetadata() {
  return writeControlMetadata('Navigation menu', '/components/navigation-menu')
}

export default function NavigationMenuRoute() {
  return <NavigationMenuPage />
}
