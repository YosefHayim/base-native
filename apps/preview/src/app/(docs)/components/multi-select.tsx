import copy from '@/copy/multi-select.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MultiSelectPage } from '@/pages/multi-select-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Multi select',
    '/components/multi-select',
    copy.description,
  )
}

export default function MultiSelectRoute() {
  return <MultiSelectPage />
}
