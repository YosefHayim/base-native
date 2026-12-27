import { writeControlMetadata } from '@/docs/page-metadata'
import { ProjectTimelinePage } from '@/pages/project-timeline-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Project timeline',
    '/components/project-timeline',
  )
}

export default function ProjectTimelineRoute() {
  return <ProjectTimelinePage />
}
