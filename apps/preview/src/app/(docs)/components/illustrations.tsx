import { writeControlMetadata } from '@/docs/page-metadata'
import { IllustrationsPage } from '@/pages/illustrations-page'

export function generateMetadata() {
  return writeControlMetadata('Illustrations', '/components/illustrations')
}

export default function IllustrationsRoute() {
  return <IllustrationsPage />
}
