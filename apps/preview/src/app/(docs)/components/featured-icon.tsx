import copy from '@/copy/featured-icon.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FeaturedIconPage } from '@/pages/featured-icon-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Featured icon',
    '/components/featured-icon',
    copy.description,
  )
}

export default function FeaturedIconRoute() {
  return <FeaturedIconPage />
}
