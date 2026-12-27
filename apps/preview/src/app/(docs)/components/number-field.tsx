import { writeControlMetadata } from '@/docs/page-metadata'
import { NumberFieldPage } from '@/pages/number-field-page'

export function generateMetadata() {
  return writeControlMetadata('Number field')
}

export default function NumberFieldRoute() {
  return <NumberFieldPage />
}
