import { writeControlMetadata } from '@/docs/page-metadata'
import { NewPasswordScreenPage } from '@/pages/new-password-screen-page'

export function generateMetadata() {
  return writeControlMetadata('New password screen')
}

export default function NewPasswordScreenRoute() {
  return <NewPasswordScreenPage />
}
