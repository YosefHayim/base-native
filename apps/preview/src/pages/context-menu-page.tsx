import { ComponentPage } from '@/docs/component-page'
import { ContextMenuPreview } from '@/pages/context-menu-preview'

import copy from '@/copy/context-menu.json'

export function ContextMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/context-menu"
      title={copy.title}
    >
      <ContextMenuPreview />
    </ComponentPage>
  )
}
