import copy from '@/copy/credit-card.json'
import { ComponentPage } from '@/docs/component-page'
import { creditCardPlayground } from '@/docs/playgrounds/credit-card'
import { CreditCardPreview } from '@/pages/credit-card-preview'
import { CreditCardShowcase } from '@/pages/credit-card-showcase'

export function CreditCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={creditCardPlayground}
      previewPath="/preview/credit-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CreditCardShowcase />}
      title={copy.title}
    >
      <CreditCardPreview />
    </ComponentPage>
  )
}
