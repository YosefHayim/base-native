import copy from '@/copy/rating.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RatingPage } from '@/pages/rating-page'

export function generateMetadata() {
  return writeControlMetadata('Rating', '/components/rating', copy.description)
}

export default function RatingRoute() {
  return <RatingPage />
}
