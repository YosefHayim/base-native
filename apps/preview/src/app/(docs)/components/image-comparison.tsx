import copy from '@/copy/image-comparison.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ImageComparisonPage } from '@/pages/image-comparison-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Image comparison',
    '/components/image-comparison',
    copy.description,
  )
}

export default function ImageComparisonRoute() {
  return <ImageComparisonPage />
}
