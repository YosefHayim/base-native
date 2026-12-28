import copy from '@/copy/streaming-text.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { StreamingTextPage } from '@/pages/streaming-text-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Streaming text',
    '/components/streaming-text',
    copy.description,
  )
}

export default function StreamingTextRoute() {
  return <StreamingTextPage />
}
