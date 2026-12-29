import copy from '@/copy/frozen-card.json'
import { ComponentPage } from '@/docs/component-page'
import { frozenCardPlayground } from '@/docs/playgrounds/frozen-card'
import { FrozenCardPreview } from '@/pages/frozen-card-preview'
import { FrozenCardShowcase } from '@/pages/frozen-card-showcase'

export function FrozenCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={frozenCardPlayground}
      previewPath="/preview/frozen-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FrozenCardShowcase />}
      title={copy.title}
    >
      <FrozenCardPreview />
    </ComponentPage>
  )
}
