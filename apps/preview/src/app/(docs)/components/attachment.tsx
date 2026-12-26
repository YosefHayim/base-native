import { writeControlMetadata } from '@/docs/page-metadata'
import { AttachmentPage } from '@/pages/attachment-page'

export function generateMetadata() {
  return writeControlMetadata('Attachment')
}

export default function AttachmentRoute() {
  return <AttachmentPage />
}
