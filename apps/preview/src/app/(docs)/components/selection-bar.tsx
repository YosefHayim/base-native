import { writeControlMetadata } from '@/docs/page-metadata'
import { SelectionBarPage } from '@/pages/selection-bar-page'

export function generateMetadata() {
  return writeControlMetadata('Selection bar', '/components/selection-bar')
}

export default function SelectionBarRoute() {
  return <SelectionBarPage />
}
