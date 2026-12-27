import { writeControlMetadata } from '@/docs/page-metadata'
import { DialogPage } from '@/pages/dialog-page'

export function generateMetadata() {
  return writeControlMetadata('Dialog', '/components/dialog')
}

export default function DialogRoute() {
  return <DialogPage />
}
