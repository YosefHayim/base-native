// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/buy-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { buyBarPlayground } from '@/docs/playgrounds/shop/buy-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BuyBarExamples } from '@/examples/shop/buy-bar-examples'
import { BuyBarShowcase } from '@/examples/shop/buy-bar-showcase'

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
