import copy from '@/copy/dot.json'
import { ComponentPage } from '@/docs/component-page'
import { DotPreview } from '@/pages/dot-preview'

export function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dot"
      title={copy.title}
    >
      <DotPreview />
    </ComponentPage>
  )
}
