// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/confidence-text.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { confidenceTextPlayground } from '@/docs/playgrounds/ai/confidence-text'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ConfidenceTextExamples } from '@/examples/ai/confidence-text-examples'
import { ConfidenceTextShowcase } from '@/examples/ai/confidence-text-showcase'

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
