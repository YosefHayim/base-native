import copy from '@/copy/gift-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { giftCardPlayground } from '@/docs/playgrounds/gift-card'
import { GiftCardExamples } from '@/pages/gift-card-examples'
import { GiftCardShowcase } from '@/pages/gift-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/gift-card',
    copy.description,
  )
}

export default function GiftCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={giftCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GiftCardShowcase />}
      title={copy.title}
    >
      <GiftCardExamples />
    </ComponentPage>
  )
}
