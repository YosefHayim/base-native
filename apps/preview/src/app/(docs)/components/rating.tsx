import { writeControlMetadata } from '@/docs/page-metadata'
import { RatingPage } from '@/pages/rating-page'

export function generateMetadata() {
  return writeControlMetadata('Rating')
}

export default function RatingRoute() {
  return <RatingPage />
}
