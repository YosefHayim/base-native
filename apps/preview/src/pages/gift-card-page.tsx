import copy from '@/copy/gift-card.json'
import { ComponentPage } from '@/docs/component-page'
import { giftCardPlayground } from '@/docs/playgrounds/gift-card'
import { GiftCardPreview } from '@/pages/gift-card-preview'
import { GiftCardShowcase } from '@/pages/gift-card-showcase'

export function GiftCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={giftCardPlayground}
      previewPath="/preview/gift-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GiftCardShowcase />}
      title={copy.title}
    >
      <GiftCardPreview />
    </ComponentPage>
  )
}
