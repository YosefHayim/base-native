import copy from '@/copy/badge-link.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { BadgeLinkPage } from '@/pages/badge-link-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Badge link',
    '/components/badge-link',
    copy.description,
  )
}

export default function BadgeLinkRoute() {
  return <BadgeLinkPage />
}
