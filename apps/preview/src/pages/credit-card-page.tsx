import copy from '@/copy/credit-card.json'
import { ComponentPage } from '@/docs/component-page'
import { CreditCardPreview } from '@/pages/credit-card-preview'

export function CreditCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/credit-card"
      title={copy.title}
    >
      <CreditCardPreview />
    </ComponentPage>
  )
}
