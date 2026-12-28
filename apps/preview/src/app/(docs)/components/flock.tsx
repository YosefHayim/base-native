import copy from '@/copy/flock.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FlockPage } from '@/pages/flock-page'

export function generateMetadata() {
  return writeControlMetadata('Flock', '/components/flock', copy.description)
}

export default function FlockRoute() {
  return <FlockPage />
}
