import { writeControlMetadata } from '@/docs/page-metadata'
import { MenubarPage } from '@/pages/menubar-page'

export function generateMetadata() {
  return writeControlMetadata('Menubar', '/components/menubar')
}

export default function MenubarRoute() {
  return <MenubarPage />
}
