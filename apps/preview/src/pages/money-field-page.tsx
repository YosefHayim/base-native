import copy from '@/copy/money-field.json'
import { ComponentPage } from '@/docs/component-page'
import { moneyFieldPlayground } from '@/docs/playgrounds/money-field'
import { MoneyFieldPreview } from '@/pages/money-field-preview'
import { MoneyFieldShowcase } from '@/pages/money-field-showcase'

export function MoneyFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moneyFieldPlayground}
      previewPath="/preview/money-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoneyFieldShowcase />}
      title={copy.title}
    >
      <MoneyFieldPreview />
    </ComponentPage>
  )
}
