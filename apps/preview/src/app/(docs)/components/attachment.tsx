import { writeControlMetadata } from '@/docs/page-metadata'
import { AttachmentPage } from '@/pages/attachment-page'

export function generateMetadata() {
  return writeControlMetadata('Attachment', '/components/attachment')
}

export default function AttachmentRoute() {
  return <AttachmentPage />
}
