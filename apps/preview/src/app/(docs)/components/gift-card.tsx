// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/gift-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { giftCardPlayground } from '@/docs/playgrounds/shop/gift-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GiftCardExamples } from '@/examples/shop/gift-card-examples'
import { GiftCardShowcase } from '@/examples/shop/gift-card-showcase'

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
