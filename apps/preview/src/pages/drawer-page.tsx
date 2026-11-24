import copy from '@/copy/drawer.json'
import { ComponentPage } from '@/docs/component-page'
import { DrawerPreview } from '@/pages/drawer-preview'

export function DrawerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/drawer"
      title={copy.title}
    >
      <DrawerPreview />
    </ComponentPage>
  )
}
