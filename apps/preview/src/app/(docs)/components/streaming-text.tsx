import { writeControlMetadata } from '@/docs/page-metadata'
import { StreamingTextPage } from '@/pages/streaming-text-page'

export function generateMetadata() {
  return writeControlMetadata('Streaming text', '/components/streaming-text')
}

export default function StreamingTextRoute() {
  return <StreamingTextPage />
}
