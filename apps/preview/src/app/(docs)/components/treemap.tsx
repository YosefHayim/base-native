import copy from '@/copy/treemap.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TreemapPage } from '@/pages/treemap-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Treemap',
    '/components/treemap',
    copy.description,
  )
}

export default function TreemapRoute() {
  return <TreemapPage />
}
