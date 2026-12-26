import { writeControlMetadata } from '@/docs/page-metadata'
import { DrawerPage } from '@/pages/drawer-page'

export function generateMetadata() {
  return writeControlMetadata('Drawer')
}

export default function DrawerRoute() {
  return <DrawerPage />
}
