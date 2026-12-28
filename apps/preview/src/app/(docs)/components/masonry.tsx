import copy from '@/copy/masonry.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MasonryPage } from '@/pages/masonry-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Masonry',
    '/components/masonry',
    copy.description,
  )
}

export default function MasonryRoute() {
  return <MasonryPage />
}
