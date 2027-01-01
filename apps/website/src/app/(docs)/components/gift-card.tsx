// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GiftCardExamples } from '@/components/shop/gift-card/examples'
import { giftCardPlayground } from '@/components/shop/gift-card/playground'
import { GiftCardShowcase } from '@/components/shop/gift-card/showcase'
import copy from '@/components/shop/gift-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
