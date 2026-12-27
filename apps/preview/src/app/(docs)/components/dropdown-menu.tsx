import { writeControlMetadata } from '@/docs/page-metadata'
import { DropdownMenuPage } from '@/pages/dropdown-menu-page'

export function generateMetadata() {
  return writeControlMetadata('Dropdown menu', '/components/dropdown-menu')
}

export default function DropdownMenuRoute() {
  return <DropdownMenuPage />
}
