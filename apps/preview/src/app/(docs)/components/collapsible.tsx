import copy from '@/copy/collapsible.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CollapsiblePage } from '@/pages/collapsible-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Collapsible',
    '/components/collapsible',
    copy.description,
  )
}

export default function CollapsibleRoute() {
  return <CollapsiblePage />
}
