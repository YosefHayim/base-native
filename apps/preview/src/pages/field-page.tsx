import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page'
import { FieldPreview } from '@/pages/field-preview'

export function FieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <FieldPreview />
    </ComponentPage>
  )
}
