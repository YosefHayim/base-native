// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/credit-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { creditCardPlayground } from '@/docs/playgrounds/shop/credit-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CreditCardExamples } from '@/examples/shop/credit-card-examples'
import { CreditCardShowcase } from '@/examples/shop/credit-card-showcase'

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
