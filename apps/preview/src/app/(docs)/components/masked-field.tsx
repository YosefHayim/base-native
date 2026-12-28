import copy from '@/copy/masked-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { MaskedFieldPage } from '@/pages/masked-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Masked field',
    '/components/masked-field',
    copy.description,
  )
}

export default function MaskedFieldRoute() {
  return <MaskedFieldPage />
}
