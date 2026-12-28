import copy from '@/copy/shimmer-text.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ShimmerTextPage } from '@/pages/shimmer-text-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Shimmer text',
    '/components/shimmer-text',
    copy.description,
  )
}

export default function ShimmerTextRoute() {
  return <ShimmerTextPage />
}
