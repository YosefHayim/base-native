import { writeControlMetadata } from '@/docs/page-metadata'
import { SelectPage } from '@/pages/select-page'

export function generateMetadata() {
  return writeControlMetadata('Select')
}

export default function SelectRoute() {
  return <SelectPage />
}
