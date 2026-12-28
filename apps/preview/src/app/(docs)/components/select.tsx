import copy from '@/copy/select.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SelectPage } from '@/pages/select-page'

export function generateMetadata() {
  return writeControlMetadata('Select', '/components/select', copy.description)
}

export default function SelectRoute() {
  return <SelectPage />
}
