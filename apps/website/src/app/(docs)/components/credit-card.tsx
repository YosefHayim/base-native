// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CreditCardExamples } from '@/components/shop/credit-card/examples'
import { creditCardPlayground } from '@/components/shop/credit-card/playground'
import { CreditCardShowcase } from '@/components/shop/credit-card/showcase'
import copy from '@/components/shop/credit-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/credit-card',
    copy.description,
  )
}

export default function CreditCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={creditCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CreditCardShowcase />}
      title={copy.title}
    >
      <CreditCardExamples />
    </ComponentPage>
  )
}
