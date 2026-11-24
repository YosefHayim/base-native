import copy from '@/copy/form.json'
import { ComponentPage } from '@/docs/component-page'
import { FormPreview } from '@/pages/form-preview'

export function FormPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/form"
      title={copy.title}
    >
      <FormPreview />
    </ComponentPage>
  )
}
