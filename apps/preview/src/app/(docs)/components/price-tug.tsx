// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/price-tug.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { priceTugPlayground } from '@/docs/playgrounds/sliders/price-tug'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PriceTugExamples } from '@/examples/sliders/price-tug-examples'
import { PriceTugShowcase } from '@/examples/sliders/price-tug-showcase'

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
