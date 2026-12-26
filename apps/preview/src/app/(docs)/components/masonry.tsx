import { writeControlMetadata } from '@/docs/page-metadata'
import { MasonryPage } from '@/pages/masonry-page'

export function generateMetadata() {
  return writeControlMetadata('Masonry')
}

export default function MasonryRoute() {
  return <MasonryPage />
}
