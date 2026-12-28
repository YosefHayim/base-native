import copy from '@/copy/empty.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EmptyPage } from '@/pages/empty-page'

export function generateMetadata() {
  return writeControlMetadata('Empty', '/components/empty', copy.description)
}

export default function EmptyRoute() {
  return <EmptyPage />
}
