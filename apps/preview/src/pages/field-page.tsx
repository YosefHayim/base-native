import { ComponentPage } from '@/docs/component-page'
import { FieldPreview } from '@/pages/field-preview'

import copy from '@/copy/field.json'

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
