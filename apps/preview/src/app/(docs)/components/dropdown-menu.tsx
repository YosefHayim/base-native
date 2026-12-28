import copy from '@/copy/dropdown-menu.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DropdownMenuPage } from '@/pages/dropdown-menu-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Dropdown menu',
    '/components/dropdown-menu',
    copy.description,
  )
}

export default function DropdownMenuRoute() {
  return <DropdownMenuPage />
}
