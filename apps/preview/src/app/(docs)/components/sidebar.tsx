import copy from '@/copy/sidebar.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SidebarPage } from '@/pages/sidebar-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Sidebar',
    '/components/sidebar',
    copy.description,
  )
}

export default function SidebarRoute() {
  return <SidebarPage />
}
