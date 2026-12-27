import { writeControlMetadata } from '@/docs/page-metadata'
import { TreeViewPage } from '@/pages/tree-view-page'

export function generateMetadata() {
  return writeControlMetadata('Tree view', '/components/tree-view')
}

export default function TreeViewRoute() {
  return <TreeViewPage />
}
