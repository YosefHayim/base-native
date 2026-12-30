// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/live-pill.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { livePillPlayground } from '@/docs/playgrounds/feedback/live-pill'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LivePillExamples } from '@/examples/feedback/live-pill-examples'
import { LivePillShowcase } from '@/examples/feedback/live-pill-showcase'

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
