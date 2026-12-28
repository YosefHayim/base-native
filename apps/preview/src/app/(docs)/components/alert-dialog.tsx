import copy from '@/copy/alert-dialog.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { AlertDialogPage } from '@/pages/alert-dialog-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Alert dialog',
    '/components/alert-dialog',
    copy.description,
  )
}

export default function AlertDialogRoute() {
  return <AlertDialogPage />
}
