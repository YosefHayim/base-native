import copy from '@/copy/delete-account-screen.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DeleteAccountScreenPage } from '@/pages/delete-account-screen-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Delete account screen',
    '/components/delete-account-screen',
    copy.description,
  )
}

export default function DeleteAccountScreenRoute() {
  return <DeleteAccountScreenPage />
}
