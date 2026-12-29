import copy from '@/copy/project-timeline.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { projectTimelinePlayground } from '@/docs/playgrounds/project-timeline'
import { ProjectTimelinePreview } from '@/pages/project-timeline-preview'
import { ProjectTimelineShowcase } from '@/pages/project-timeline-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/project-timeline',
    copy.description,
  )
}

export default function ProjectTimelinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={projectTimelinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ProjectTimelineShowcase />}
      title={copy.title}
    >
      <ProjectTimelinePreview />
    </ComponentPage>
  )
}
