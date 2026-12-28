import copy from '@/copy/source-peek.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { SourcePeekPage } from '@/pages/source-peek-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Source peek',
    '/components/source-peek',
    copy.description,
  )
}

export default function SourcePeekRoute() {
  return <SourcePeekPage />
}
