import copy from '@/copy/menubar.json'
import { ComponentPage } from '@/docs/component-page'
import { MenubarPreview } from '@/pages/menubar-preview'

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
