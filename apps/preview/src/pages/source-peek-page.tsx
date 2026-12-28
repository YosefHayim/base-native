import copy from '@/copy/source-peek.json'
import { ComponentPage } from '@/docs/component-page'
import { sourcePeekPlayground } from '@/docs/playgrounds/source-peek'
import { SourcePeekPreview } from '@/pages/source-peek-preview'
import { SourcePeekShowcase } from '@/pages/source-peek-showcase'

export function SourcePeekPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={sourcePeekPlayground}
      previewPath="/preview/source-peek"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SourcePeekShowcase />}
      title={copy.title}
    >
      <SourcePeekPreview />
    </ComponentPage>
  )
}
