import copy from '@/copy/expanding-card.json'
import { ComponentPage } from '@/docs/component-page'
import { expandingCardPlayground } from '@/docs/playgrounds/expanding-card'
import { ExpandingCardPreview } from '@/pages/expanding-card-preview'
import { ExpandingCardShowcase } from '@/pages/expanding-card-showcase'

export function ExpandingCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={expandingCardPlayground}
      previewPath="/preview/expanding-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ExpandingCardShowcase />}
      title={copy.title}
    >
      <ExpandingCardPreview />
    </ComponentPage>
  )
}
