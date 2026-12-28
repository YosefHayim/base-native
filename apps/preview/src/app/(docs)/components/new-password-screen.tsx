import copy from '@/copy/new-password-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { NewPasswordScreenPage } from '@/pages/new-password-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'New password screen',
    '/components/new-password-screen',
    copy.description,
  )
}

export default function NewPasswordScreenRoute() {
  return <NewPasswordScreenPage />
}
