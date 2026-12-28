import copy from '@/copy/menubar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MenubarPage } from '@/pages/menubar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Menubar',
    '/components/menubar',
    copy.description,
  )
}

export default function MenubarRoute() {
  return <MenubarPage />
}
