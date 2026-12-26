import { writeControlMetadata } from '@/docs/page-metadata'
import { ComboboxPage } from '@/pages/combobox-page'

export function generateMetadata() {
  return writeControlMetadata('Combobox')
}

export default function ComboboxRoute() {
  return <ComboboxPage />
}
