// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ConfidenceTextExamples } from '@/components/ai/confidence-text/examples'
import { confidenceTextPlayground } from '@/components/ai/confidence-text/playground'
import { ConfidenceTextShowcase } from '@/components/ai/confidence-text/showcase'
import copy from '@/components/ai/confidence-text/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/confidence-text',
    copy.description,
  )
}

export default function ConfidenceTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={confidenceTextPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfidenceTextShowcase />}
      title={copy.title}
    >
      <ConfidenceTextExamples />
    </ComponentPage>
  )
}
