// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/timeline.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { timelinePlayground } from '@/docs/playgrounds/lists-and-tables/timeline'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TimelineExamples } from '@/examples/lists-and-tables/timeline-examples'
import { TimelineShowcase } from '@/examples/lists-and-tables/timeline-showcase'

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
