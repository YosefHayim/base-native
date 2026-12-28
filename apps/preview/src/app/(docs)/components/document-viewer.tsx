import copy from '@/copy/document-viewer.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { DocumentViewerPage } from '@/pages/document-viewer-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Document viewer',
    '/components/document-viewer',
    copy.description,
  )
}

export default function DocumentViewerRoute() {
  return <DocumentViewerPage />
}
