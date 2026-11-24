import copy from '@/copy/field.json'
import { ComponentPage } from '@/docs/component-page'
import { FieldPreview } from '@/pages/field-preview'

export function FieldPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/field"
      title={copy.title}
    >
      <FieldPreview />
    </ComponentPage>
  )
}
