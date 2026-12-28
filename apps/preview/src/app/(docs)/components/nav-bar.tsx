import copy from '@/copy/nav-bar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NavBarPage } from '@/pages/nav-bar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Nav bar',
    '/components/nav-bar',
    copy.description,
  )
}

export default function NavBarRoute() {
  return <NavBarPage />
}
