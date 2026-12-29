import copy from '@/copy/price-range.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { priceRangePlayground } from '@/docs/playgrounds/price-range'
import { PriceRangeExamples } from '@/pages/price-range-examples'
import { PriceRangeShowcase } from '@/pages/price-range-showcase'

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
