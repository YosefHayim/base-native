import { writeControlMetadata } from '@/docs/page-metadata'
import { PasswordFieldPage } from '@/pages/password-field-page'

export function generateMetadata() {
  return writeControlMetadata('Password field')
}

export default function PasswordFieldRoute() {
  return <PasswordFieldPage />
}
