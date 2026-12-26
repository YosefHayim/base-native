import { writeControlMetadata } from '@/docs/page-metadata'
import { CollapsiblePage } from '@/pages/collapsible-page'

export function generateMetadata() {
  return writeControlMetadata('Collapsible')
}

export default function CollapsibleRoute() {
  return <CollapsiblePage />
}
