import { writeControlMetadata } from '@/docs/page-metadata'
import { TimelinePage } from '@/pages/timeline-page'

export function generateMetadata() {
  return writeControlMetadata('Timeline', '/components/timeline')
}

export default function TimelineRoute() {
  return <TimelinePage />
}
