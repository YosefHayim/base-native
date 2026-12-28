import copy from '@/copy/thinking-trail.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ThinkingTrailPage } from '@/pages/thinking-trail-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Thinking trail',
    '/components/thinking-trail',
    copy.description,
  )
}

export default function ThinkingTrailRoute() {
  return <ThinkingTrailPage />
}
