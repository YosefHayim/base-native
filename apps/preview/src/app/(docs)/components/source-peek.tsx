// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/source-peek.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { sourcePeekPlayground } from '@/docs/playgrounds/ai/source-peek'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SourcePeekExamples } from '@/examples/ai/source-peek-examples'
import { SourcePeekShowcase } from '@/examples/ai/source-peek-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/source-peek',
    copy.description,
  )
}

export default function SourcePeekPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sourcePeekPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SourcePeekShowcase />}
      title={copy.title}
    >
      <SourcePeekExamples />
    </ComponentPage>
  )
}
