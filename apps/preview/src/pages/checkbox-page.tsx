import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page'
import { CheckboxPreview } from '@/pages/checkbox-preview'

export function CheckboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/checkbox"
      title={copy.title}
    >
      <CheckboxPreview />
    </ComponentPage>
  )
}
