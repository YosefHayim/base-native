// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/pay-in-parts.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { payInPartsPlayground } from '@/docs/playgrounds/shop/pay-in-parts'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PayInPartsExamples } from '@/examples/shop/pay-in-parts-examples'
import { PayInPartsShowcase } from '@/examples/shop/pay-in-parts-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pay-in-parts',
    copy.description,
  )
}

export default function PayInPartsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={payInPartsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PayInPartsShowcase />}
      title={copy.title}
    >
      <PayInPartsExamples />
    </ComponentPage>
  )
}
