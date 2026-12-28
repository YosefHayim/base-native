import copy from '@/copy/illustrations.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { IllustrationsPage } from '@/pages/illustrations-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Illustrations',
    '/components/illustrations',
    copy.description,
  )
}

export default function IllustrationsRoute() {
  return <IllustrationsPage />
}
