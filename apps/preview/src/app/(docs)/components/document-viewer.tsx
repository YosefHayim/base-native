import { writeControlMetadata } from '@/docs/page-metadata'
import { DocumentViewerPage } from '@/pages/document-viewer-page'

export function generateMetadata() {
  return writeControlMetadata('Document viewer', '/components/document-viewer')
}

export default function DocumentViewerRoute() {
  return <DocumentViewerPage />
}
