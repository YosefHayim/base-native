import { ComponentPage } from '@/docs/component-page'
import { SidebarPreview } from '@/pages/sidebar-preview'

import copy from '@/copy/sidebar.json'

export function SidebarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sidebar"
      title={copy.title}
    >
      <SidebarPreview />
    </ComponentPage>
  )
}
