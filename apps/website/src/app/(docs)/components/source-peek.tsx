// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SourcePeekExamples } from '@/components/ai/source-peek/examples'
import { sourcePeekPlayground } from '@/components/ai/source-peek/playground'
import { SourcePeekShowcase } from '@/components/ai/source-peek/showcase'
import copy from '@/components/ai/source-peek/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
