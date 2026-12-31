// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/project-timeline.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { projectTimelinePlayground } from '@/docs/playgrounds/dates-and-times/project-timeline'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ProjectTimelineExamples } from '@/examples/dates-and-times/project-timeline-examples'
import { ProjectTimelineShowcase } from '@/examples/dates-and-times/project-timeline-showcase'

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
      <ProjectTimelineExamples />
    </ComponentPage>
  )
}
