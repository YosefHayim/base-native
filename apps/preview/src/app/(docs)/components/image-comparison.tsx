import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageComparisonPage } from '@/pages/image-comparison-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Image comparison',
    '/components/image-comparison',
  )
}

export default function ImageComparisonRoute() {
  return <ImageComparisonPage />
}
