import { writeControlMetadata } from '@/docs/page-metadata'
import { PhoneFieldPage } from '@/pages/phone-field-page'

export function generateMetadata() {
  return writeControlMetadata('Phone field', '/components/phone-field')
}

export default function PhoneFieldRoute() {
  return <PhoneFieldPage />
}
