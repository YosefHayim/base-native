// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PayInPartsExamples } from '@/components/shop/pay-in-parts/examples'
import { payInPartsPlayground } from '@/components/shop/pay-in-parts/playground'
import { PayInPartsShowcase } from '@/components/shop/pay-in-parts/showcase'
import copy from '@/components/shop/pay-in-parts/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
