// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/price-range.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { priceRangePlayground } from '@/docs/playgrounds/sliders/price-range'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PriceRangeExamples } from '@/examples/sliders/price-range-examples'
import { PriceRangeShowcase } from '@/examples/sliders/price-range-showcase'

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
