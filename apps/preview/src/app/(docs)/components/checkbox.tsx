import copy from '@/copy/checkbox.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { CheckboxPage } from '@/pages/checkbox-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Checkbox',
    '/components/checkbox',
    copy.description,
  )
}

export default function CheckboxRoute() {
  return <CheckboxPage />
}
