import copy from '@/copy/flip-card.json'
import { ComponentPage } from '@/docs/component-page'
import { flipCardPlayground } from '@/docs/playgrounds/flip-card'
import { FlipCardPreview } from '@/pages/flip-card-preview'
import { FlipCardShowcase } from '@/pages/flip-card-showcase'

export function FlipCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={flipCardPlayground}
      previewPath="/preview/flip-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FlipCardShowcase />}
      title={copy.title}
    >
      <FlipCardPreview />
    </ComponentPage>
  )
}
