import copy from '@/copy/project-timeline.json'
import { ComponentPage } from '@/docs/component-page'
import { ProjectTimelinePreview } from '@/pages/project-timeline-preview'
import { ProjectTimelineShowcase } from '@/pages/project-timeline-showcase'

export function ProjectTimelinePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/project-timeline"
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
