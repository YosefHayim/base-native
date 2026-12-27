import { writeControlMetadata } from '@/docs/page-metadata'
import { MultiSelectPage } from '@/pages/multi-select-page'

export function generateMetadata() {
  return writeControlMetadata('Multi select', '/components/multi-select')
}

export default function MultiSelectRoute() {
  return <MultiSelectPage />
}
