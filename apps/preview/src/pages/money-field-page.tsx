import copy from '@/copy/money-field.json'
import { ComponentPage } from '@/docs/component-page'
import { MoneyFieldPreview } from '@/pages/money-field-preview'
import { MoneyFieldShowcase } from '@/pages/money-field-showcase'

export function MoneyFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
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
