import { writeControlMetadata } from '@/docs/page-metadata'
import { SidebarPage } from '@/pages/sidebar-page'

export function generateMetadata() {
  return writeControlMetadata('Sidebar')
}

export default function SidebarRoute() {
  return <SidebarPage />
}
