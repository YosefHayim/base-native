import { writeControlMetadata } from '@/docs/page-metadata'
import { SourcePeekPage } from '@/pages/source-peek-page'

export function generateMetadata() {
  return writeControlMetadata('Source peek')
}

export default function SourcePeekRoute() {
  return <SourcePeekPage />
}
