import copy from '@/copy/credit-card.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CreditCardPreview } from '@/pages/credit-card-preview'

export function CreditCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/credit-card"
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
      <CreditCardPreview />
    </ComponentPage>
  )
}
