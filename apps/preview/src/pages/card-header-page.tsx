import copy from '@/copy/card-header.json'
import { ComponentPage } from '@/docs/component-page'
import { cardHeaderPlayground } from '@/docs/playgrounds/card-header'
import { CardHeaderPreview } from '@/pages/card-header-preview'
import { CardHeaderShowcase } from '@/pages/card-header-showcase'

export function CardHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cardHeaderPlayground}
      previewPath="/preview/card-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CardHeaderShowcase />}
      title={copy.title}
    >
      <CardHeaderPreview />
    </ComponentPage>
  )
}
