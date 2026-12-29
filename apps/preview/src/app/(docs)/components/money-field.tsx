import copy from '@/copy/money-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { moneyFieldPlayground } from '@/docs/playgrounds/money-field'
import { MoneyFieldExamples } from '@/pages/money-field-examples'
import { MoneyFieldShowcase } from '@/pages/money-field-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/money-field',
    copy.description,
  )
}

export default function MoneyFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moneyFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoneyFieldShowcase />}
      title={copy.title}
    >
      <MoneyFieldExamples />
    </ComponentPage>
  )
}
