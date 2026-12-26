import { writeControlMetadata } from '@/docs/page-metadata'
import { TextFieldPage } from '@/pages/text-field-page'

export function generateMetadata() {
  return writeControlMetadata('Text field')
}

export default function TextFieldRoute() {
  return <TextFieldPage />
}
