import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page'
import { formPlayground } from '@/docs/playgrounds/form'
import { FormPreview } from '@/pages/form-preview'
import { FormShowcase } from '@/pages/form-showcase'

export function FormPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={formPlayground}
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
