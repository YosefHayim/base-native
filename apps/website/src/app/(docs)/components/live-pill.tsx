// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LivePillExamples } from '@/components/feedback/live-pill/examples'
import { livePillPlayground } from '@/components/feedback/live-pill/playground'
import { LivePillShowcase } from '@/components/feedback/live-pill/showcase'
import copy from '@/components/feedback/live-pill/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/live-pill',
    copy.description,
  )
}

export default function LivePillPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={livePillPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LivePillShowcase />}
      title={copy.title}
    >
      <LivePillExamples />
    </ComponentPage>
  )
}
