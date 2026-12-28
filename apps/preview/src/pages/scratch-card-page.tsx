import copy from '@/copy/scratch-card.json'
import { ComponentPage } from '@/docs/component-page'
import { scratchCardPlayground } from '@/docs/playgrounds/scratch-card'
import { ScratchCardPreview } from '@/pages/scratch-card-preview'
import { ScratchCardShowcase } from '@/pages/scratch-card-showcase'

export function ScratchCardPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={scratchCardPlayground}
      previewPath="/preview/scratch-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScratchCardShowcase />}
      title={copy.title}
    >
      <ScratchCardPreview />
    </ComponentPage>
  )
}
