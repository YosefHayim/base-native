import { writeControlMetadata } from '@/docs/page-metadata'
import { ThinkingTrailPage } from '@/pages/thinking-trail-page'

export function generateMetadata() {
  return writeControlMetadata('Thinking trail', '/components/thinking-trail')
}

export default function ThinkingTrailRoute() {
  return <ThinkingTrailPage />
}
