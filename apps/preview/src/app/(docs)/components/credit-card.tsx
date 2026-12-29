import copy from '@/copy/credit-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { creditCardPlayground } from '@/docs/playgrounds/credit-card'
import { CreditCardExamples } from '@/pages/credit-card-examples'
import { CreditCardShowcase } from '@/pages/credit-card-showcase'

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
