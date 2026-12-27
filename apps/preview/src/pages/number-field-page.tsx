import copy from '@/copy/number-field.json'
import { ComponentPage } from '@/docs/component-page'
import { NumberFieldPreview } from '@/pages/number-field-preview'
import { NumberFieldShowcase } from '@/pages/number-field-showcase'

export function NumberFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/number-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NumberFieldShowcase />}
      title={copy.title}
    >
      <NumberFieldPreview />
    </ComponentPage>
  )
}
