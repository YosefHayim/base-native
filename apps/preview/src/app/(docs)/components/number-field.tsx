import copy from '@/copy/number-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NumberFieldPage } from '@/pages/number-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Number field',
    '/components/number-field',
    copy.description,
  )
}

export default function NumberFieldRoute() {
  return <NumberFieldPage />
}
