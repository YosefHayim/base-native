// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BuyBarExamples } from '@/components/shop/buy-bar/examples'
import { buyBarPlayground } from '@/components/shop/buy-bar/playground'
import { BuyBarShowcase } from '@/components/shop/buy-bar/showcase'
import copy from '@/components/shop/buy-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/buy-bar',
    copy.description,
  )
}

export default function BuyBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={buyBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BuyBarShowcase />}
      title={copy.title}
    >
      <BuyBarExamples />
    </ComponentPage>
  )
}
