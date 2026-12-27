import { writeControlMetadata } from '@/docs/page-metadata'
import { FieldPage } from '@/pages/field-page'

export function generateMetadata() {
  return writeControlMetadata('Field', '/components/field')
}

export default function FieldRoute() {
  return <FieldPage />
}
