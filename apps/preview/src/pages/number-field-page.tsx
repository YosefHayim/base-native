import copy from '@/copy/number-field.json'
import { ComponentPage } from '@/docs/component-page'
import { numberFieldPlayground } from '@/docs/playgrounds/number-field'
import { NumberFieldPreview } from '@/pages/number-field-preview'
import { NumberFieldShowcase } from '@/pages/number-field-showcase'

export function NumberFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={numberFieldPlayground}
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
