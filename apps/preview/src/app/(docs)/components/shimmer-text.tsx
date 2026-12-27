import { writeControlMetadata } from '@/docs/page-metadata'
import { ShimmerTextPage } from '@/pages/shimmer-text-page'

export function generateMetadata() {
  return writeControlMetadata('Shimmer text', '/components/shimmer-text')
}

export default function ShimmerTextRoute() {
  return <ShimmerTextPage />
}
