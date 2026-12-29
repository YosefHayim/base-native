import copy from '@/copy/live-pill.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { livePillPlayground } from '@/docs/playgrounds/live-pill'
import { LivePillExamples } from '@/pages/live-pill-examples'
import { LivePillShowcase } from '@/pages/live-pill-showcase'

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
