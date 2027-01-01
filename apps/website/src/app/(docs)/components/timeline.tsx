// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TimelineExamples } from '@/components/lists-and-tables/timeline/examples'
import { timelinePlayground } from '@/components/lists-and-tables/timeline/playground'
import { TimelineShowcase } from '@/components/lists-and-tables/timeline/showcase'
import copy from '@/components/lists-and-tables/timeline/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
