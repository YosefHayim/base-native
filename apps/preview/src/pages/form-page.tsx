import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { FormPreview } from '@/pages/form-preview'

export function FormPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/form"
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
      <FormPreview />
    </ComponentPage>
  )
}
