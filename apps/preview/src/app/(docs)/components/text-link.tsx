import copy from '@/copy/text-link.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { TextLinkPage } from '@/pages/text-link-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Text link',
    '/components/text-link',
    copy.description,
  )
}

export default function TextLinkRoute() {
  return <TextLinkPage />
}
