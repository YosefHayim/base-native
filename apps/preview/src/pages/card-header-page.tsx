import copy from '@/copy/card-header.json'
import { ComponentPage } from '@/docs/component-page'
import { CardHeaderPreview } from '@/pages/card-header-preview'

export function CardHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card-header"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <CardHeaderPreview />
    </ComponentPage>
  )
}
