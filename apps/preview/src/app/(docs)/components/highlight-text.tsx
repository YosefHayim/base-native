// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/highlight-text.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { highlightTextPlayground } from '@/docs/playgrounds/words-and-labels/highlight-text'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HighlightTextExamples } from '@/examples/words-and-labels/highlight-text-examples'
import { HighlightTextShowcase } from '@/examples/words-and-labels/highlight-text-showcase'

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
