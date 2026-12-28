import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page'
import { fieldPlayground } from '@/docs/playgrounds/field'
import { FieldPreview } from '@/pages/field-preview'
import { FieldShowcase } from '@/pages/field-showcase'

export function FieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fieldPlayground}
      previewPath="/preview/field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FieldShowcase />}
      title={copy.title}
    >
      <FieldPreview />
    </ComponentPage>
  )
}
