import copy from '@/copy/link-preview.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LinkPreviewPage } from '@/pages/link-preview-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Link preview',
    '/components/link-preview',
    copy.description,
  )
}

export default function LinkPreviewRoute() {
  return <LinkPreviewPage />
}
