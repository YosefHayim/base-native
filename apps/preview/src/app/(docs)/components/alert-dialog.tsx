import { writeControlMetadata } from '@/docs/page-metadata'
import { AlertDialogPage } from '@/pages/alert-dialog-page'

export function generateMetadata() {
  return writeControlMetadata('Alert dialog', '/components/alert-dialog')
}

export default function AlertDialogRoute() {
  return <AlertDialogPage />
}
