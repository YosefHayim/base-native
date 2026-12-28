import copy from '@/copy/tree-view.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TreeViewPage } from '@/pages/tree-view-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Tree view',
    '/components/tree-view',
    copy.description,
  )
}

export default function TreeViewRoute() {
  return <TreeViewPage />
}
