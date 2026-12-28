import copy from '@/copy/field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { FieldPage } from '@/pages/field-page'

export function generateMetadata() {
  return writeControlMetadata('Field', '/components/field', copy.description)
}

export default function FieldRoute() {
  return <FieldPage />
}
