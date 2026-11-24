import copy from '@/copy/card.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CardPreview } from '@/pages/card-preview'

export function CardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/card"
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
      <CardPreview />
    </ComponentPage>
  )
}
