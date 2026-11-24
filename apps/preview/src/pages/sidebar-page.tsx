import copy from '@/copy/sidebar.json'
import { ComponentPage } from '@/docs/component-page'
import { SidebarPreview } from '@/pages/sidebar-preview'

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
