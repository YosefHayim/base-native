import copy from '@/copy/dialog.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DialogPage } from '@/pages/dialog-page'

export function generateMetadata() {
  return writeControlMetadata('Dialog', '/components/dialog', copy.description)
}

export default function DialogRoute() {
  return <DialogPage />
}
