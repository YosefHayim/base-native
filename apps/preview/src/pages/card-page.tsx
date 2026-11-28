import copy from '@/copy/card.json'
import { ComponentPage } from '@/docs/component-page'
import { CardPreview } from '@/pages/card-preview'

export function CardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <CardPreview />
    </ComponentPage>
  )
}
