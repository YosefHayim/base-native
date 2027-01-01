// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PriceRangeExamples } from '@/components/sliders/price-range/examples'
import { priceRangePlayground } from '@/components/sliders/price-range/playground'
import { PriceRangeShowcase } from '@/components/sliders/price-range/showcase'
import copy from '@/components/sliders/price-range/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/price-range',
    copy.description,
  )
}

export default function PriceRangePage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={priceRangePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PriceRangeShowcase />}
      title={copy.title}
    >
      <PriceRangeExamples />
    </ComponentPage>
  )
}
