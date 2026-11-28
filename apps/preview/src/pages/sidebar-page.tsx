import copy from '@/copy/sidebar.json'
import { ComponentPage } from '@/docs/component-page'
import { SidebarPreview } from '@/pages/sidebar-preview'

export function SidebarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sidebar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SidebarPreview />
    </ComponentPage>
  )
}
