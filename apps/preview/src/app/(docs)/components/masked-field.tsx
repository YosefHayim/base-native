import { writeControlMetadata } from '@/docs/page-metadata'
import { MaskedFieldPage } from '@/pages/masked-field-page'

export function generateMetadata() {
  return writeControlMetadata('Masked field')
}

export default function MaskedFieldRoute() {
  return <MaskedFieldPage />
}
