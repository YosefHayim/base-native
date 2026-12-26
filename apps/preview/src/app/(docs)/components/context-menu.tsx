import { writeControlMetadata } from '@/docs/page-metadata'
import { ContextMenuPage } from '@/pages/context-menu-page'

export function generateMetadata() {
  return writeControlMetadata('Context menu')
}

export default function ContextMenuRoute() {
  return <ContextMenuPage />
}
