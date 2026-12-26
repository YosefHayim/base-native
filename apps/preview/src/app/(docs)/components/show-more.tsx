import { writeControlMetadata } from '@/docs/page-metadata'
import { ShowMorePage } from '@/pages/show-more-page'

export function generateMetadata() {
  return writeControlMetadata('Show more')
}

export default function ShowMoreRoute() {
  return <ShowMorePage />
}
