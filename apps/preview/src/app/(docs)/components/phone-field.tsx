import copy from '@/copy/phone-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PhoneFieldPage } from '@/pages/phone-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Phone field',
    '/components/phone-field',
    copy.description,
  )
}

export default function PhoneFieldRoute() {
  return <PhoneFieldPage />
}
