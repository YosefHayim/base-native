import { writeControlMetadata } from '@/docs/page-metadata'
import { NavBarPage } from '@/pages/nav-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Nav bar', '/components/nav-bar')
}

export default function NavBarRoute() {
  return <NavBarPage />
}
