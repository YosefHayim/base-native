import copy from '@/copy/card-header.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CardHeaderPreview } from '@/pages/card-header-preview'

export function CardHeaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card-header"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <CardHeaderPreview />
    </ComponentPage>
  )
}
