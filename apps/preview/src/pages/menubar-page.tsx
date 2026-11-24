import { ComponentPage } from '@/docs/component-page'
import { MenubarPreview } from '@/pages/menubar-preview'

import copy from '@/copy/menubar.json'

export function MenubarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/menubar"
      title={copy.title}
    >
      <MenubarPreview />
    </ComponentPage>
  )
}
