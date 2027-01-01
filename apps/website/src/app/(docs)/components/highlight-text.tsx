// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HighlightTextExamples } from '@/components/words-and-labels/highlight-text/examples'
import { highlightTextPlayground } from '@/components/words-and-labels/highlight-text/playground'
import { HighlightTextShowcase } from '@/components/words-and-labels/highlight-text/showcase'
import copy from '@/components/words-and-labels/highlight-text/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
