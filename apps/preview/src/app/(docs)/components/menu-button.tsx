import { writeControlMetadata } from '@/docs/page-metadata'
import { MenuButtonPage } from '@/pages/menu-button-page'

export function generateMetadata() {
  return writeControlMetadata('Menu button', '/components/menu-button')
}

export default function MenuButtonRoute() {
  return <MenuButtonPage />
}
