import copy from '@/copy/password-field.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PasswordFieldPage } from '@/pages/password-field-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Password field',
    '/components/password-field',
    copy.description,
  )
}

export default function PasswordFieldRoute() {
  return <PasswordFieldPage />
}
