import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FieldPreview } from '@/pages/field-preview'

export function FieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/field"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <FieldPreview />
    </ComponentPage>
  )
}
