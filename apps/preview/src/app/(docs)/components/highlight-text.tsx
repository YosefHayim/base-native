import copy from '@/copy/highlight-text.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { highlightTextPlayground } from '@/docs/playgrounds/highlight-text'
import { HighlightTextExamples } from '@/pages/highlight-text-examples'
import { HighlightTextShowcase } from '@/pages/highlight-text-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/highlight-text',
    copy.description,
  )
}

export default function HighlightTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={highlightTextPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HighlightTextShowcase />}
      title={copy.title}
    >
      <HighlightTextExamples />
    </ComponentPage>
  )
}
