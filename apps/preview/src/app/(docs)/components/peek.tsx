import copy from '@/copy/peek.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PeekPage } from '@/pages/peek-page'

export function generateMetadata() {
  return writeControlMetadata('Peek', '/components/peek', copy.description)
}

export default function PeekRoute() {
  return <PeekPage />
}
