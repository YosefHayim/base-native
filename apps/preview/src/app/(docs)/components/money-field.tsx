// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/money-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { moneyFieldPlayground } from '@/docs/playgrounds/fields/money-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MoneyFieldExamples } from '@/examples/fields/money-field-examples'
import { MoneyFieldShowcase } from '@/examples/fields/money-field-showcase'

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
