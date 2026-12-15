import copy from '@/copy/masked-field.json'
import { ComponentPage } from '@/docs/component-page'
import { MaskedFieldPreview } from '@/pages/masked-field-preview'

export function MaskedFieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/masked-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MaskedFieldPreview />
    </ComponentPage>
  )
}
