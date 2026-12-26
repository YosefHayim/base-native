import { writeControlMetadata } from '@/docs/page-metadata'
import { FeaturedIconPage } from '@/pages/featured-icon-page'

export function generateMetadata() {
  return writeControlMetadata('Featured icon')
}

export default function FeaturedIconRoute() {
  return <FeaturedIconPage />
}
