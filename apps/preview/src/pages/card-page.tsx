import copy from '@/copy/card.json'
import { ComponentPage } from '@/docs/component-page'
import { cardPlayground } from '@/docs/playgrounds/card'
import { CardPreview } from '@/pages/card-preview'
import { CardShowcase } from '@/pages/card-showcase'

export function CardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cardPlayground}
      previewPath="/preview/card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CardShowcase />}
      title={copy.title}
    >
      <CardPreview />
    </ComponentPage>
  )
}
