import copy from '@/copy/timeline.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { timelinePlayground } from '@/docs/playgrounds/timeline'
import { TimelineExamples } from '@/pages/timeline-examples'
import { TimelineShowcase } from '@/pages/timeline-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/timeline',
    copy.description,
  )
}

export default function TimelinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={timelinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TimelineShowcase />}
      title={copy.title}
    >
      <TimelineExamples />
    </ComponentPage>
  )
}
