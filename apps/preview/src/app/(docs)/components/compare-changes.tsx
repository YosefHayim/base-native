import copy from '@/copy/compare-changes.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CompareChangesPage } from '@/pages/compare-changes-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Compare changes',
    '/components/compare-changes',
    copy.description,
  )
}

export default function CompareChangesRoute() {
  return <CompareChangesPage />
}
