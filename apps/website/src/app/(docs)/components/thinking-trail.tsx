// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ThinkingTrailExamples } from '@/components/ai/thinking-trail/examples'
import { thinkingTrailPlayground } from '@/components/ai/thinking-trail/playground'
import { ThinkingTrailShowcase } from '@/components/ai/thinking-trail/showcase'
import copy from '@/components/ai/thinking-trail/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/thinking-trail',
    copy.description,
  )
}

export default function ThinkingTrailPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={thinkingTrailPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThinkingTrailShowcase />}
      title={copy.title}
    >
      <ThinkingTrailExamples />
    </ComponentPage>
  )
}
