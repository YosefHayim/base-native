import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page'
import { FormPreview } from '@/pages/form-preview'
import { FormShowcase } from '@/pages/form-showcase'

export function FormPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/form"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FormShowcase />}
      title={copy.title}
    >
      <FormPreview />
    </ComponentPage>
  )
}
