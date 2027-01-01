// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PriceTugExamples } from '@/components/sliders/price-tug/examples'
import { priceTugPlayground } from '@/components/sliders/price-tug/playground'
import { PriceTugShowcase } from '@/components/sliders/price-tug/showcase'
import copy from '@/components/sliders/price-tug/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/price-tug',
    copy.description,
  )
}

export default function PriceTugPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={priceTugPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PriceTugShowcase />}
      title={copy.title}
    >
      <PriceTugExamples />
    </ComponentPage>
  )
}
