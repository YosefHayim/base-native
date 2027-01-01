// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ProjectTimelineExamples } from '@/components/dates-and-times/project-timeline/examples'
import { projectTimelinePlayground } from '@/components/dates-and-times/project-timeline/playground'
import { ProjectTimelineShowcase } from '@/components/dates-and-times/project-timeline/showcase'
import copy from '@/components/dates-and-times/project-timeline/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
