import { writeControlMetadata } from '@/docs/page-metadata'
import { FlockPage } from '@/pages/flock-page'

export function generateMetadata() {
  return writeControlMetadata('Flock')
}

export default function FlockRoute() {
  return <FlockPage />
}
