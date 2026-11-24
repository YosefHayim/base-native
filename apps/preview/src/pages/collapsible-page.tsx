import copy from '@/copy/collapsible.json'
import { ComponentPage } from '@/docs/component-page'
import { CollapsiblePreview } from '@/pages/collapsible-preview'

export function CollapsiblePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/collapsible"
      title={copy.title}
    >
      <CollapsiblePreview />
    </ComponentPage>
  )
}
