import copy from '@/copy/combobox.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ComboboxPage } from '@/pages/combobox-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Combobox',
    '/components/combobox',
    copy.description,
  )
}

export default function ComboboxRoute() {
  return <ComboboxPage />
}
