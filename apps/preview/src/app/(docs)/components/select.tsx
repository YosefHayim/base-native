import { writeControlMetadata } from '@/docs/page-metadata'
import { SelectPage } from '@/pages/select-page'

export function generateMetadata() {
  return writeControlMetadata('Select', '/components/select')
}

export default function SelectRoute() {
  return <SelectPage />
}
