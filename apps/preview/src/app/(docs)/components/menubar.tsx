import { writeControlMetadata } from '@/docs/page-metadata'
import { MenubarPage } from '@/pages/menubar-page'

export function generateMetadata() {
  return writeControlMetadata('Menubar')
}

export default function MenubarRoute() {
  return <MenubarPage />
}
