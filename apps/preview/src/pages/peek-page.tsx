import copy from '@/copy/peek.json'
import { ComponentPage } from '@/docs/component-page'
import { peekPlayground } from '@/docs/playgrounds/peek'
import { PeekPreview } from '@/pages/peek-preview'
import { PeekShowcase } from '@/pages/peek-showcase'

export function PeekPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={peekPlayground}
      previewPath="/preview/peek"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PeekShowcase />}
      title={copy.title}
    >
      <PeekPreview />
    </ComponentPage>
  )
}
