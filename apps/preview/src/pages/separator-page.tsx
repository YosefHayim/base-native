import copy from '@/copy/separator.json'
import { ComponentPage } from '@/docs/component-page'
import { SeparatorPreview } from '@/pages/separator-preview'

export function SeparatorPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/separator"
      title={copy.title}
    >
      <SeparatorPreview />
    </ComponentPage>
  )
}
