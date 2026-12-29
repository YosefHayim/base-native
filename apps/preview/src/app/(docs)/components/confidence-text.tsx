import copy from '@/copy/confidence-text.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { confidenceTextPlayground } from '@/docs/playgrounds/confidence-text'
import { ConfidenceTextExamples } from '@/pages/confidence-text-examples'
import { ConfidenceTextShowcase } from '@/pages/confidence-text-showcase'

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
