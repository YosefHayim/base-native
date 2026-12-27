import { writeControlMetadata } from '@/docs/page-metadata'
import { LinkPreviewPage } from '@/pages/link-preview-page'

export function generateMetadata() {
  return writeControlMetadata('Link preview', '/components/link-preview')
}

export default function LinkPreviewRoute() {
  return <LinkPreviewPage />
}
