import { writeControlMetadata } from '@/docs/page-metadata'
import { TreemapPage } from '@/pages/treemap-page'

export function generateMetadata() {
  return writeControlMetadata('Treemap', '/components/treemap')
}

export default function TreemapRoute() {
  return <TreemapPage />
}
