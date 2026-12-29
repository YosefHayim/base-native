import copy from '@/copy/source-peek.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { sourcePeekPlayground } from '@/docs/playgrounds/source-peek'
import { SourcePeekExamples } from '@/pages/source-peek-examples'
import { SourcePeekShowcase } from '@/pages/source-peek-showcase'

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
