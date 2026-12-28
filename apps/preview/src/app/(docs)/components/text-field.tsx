import { writeControlMetadata } from '@/docs/page-metadata'
import en from '@/en.json'
import { TextFieldPage } from '@/pages/text-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Text field',
    '/components/text-field',
    en.textFieldDescription,
  )
}

export default function TextFieldRoute() {
  return <TextFieldPage />
}
