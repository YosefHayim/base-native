// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MoneyFieldExamples } from '@/components/fields/money-field/examples'
import { moneyFieldPlayground } from '@/components/fields/money-field/playground'
import { MoneyFieldShowcase } from '@/components/fields/money-field/showcase'
import copy from '@/components/fields/money-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
