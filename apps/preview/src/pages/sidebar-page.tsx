import copy from '@/copy/sidebar.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { SidebarPreview } from '@/pages/sidebar-preview'

export function SidebarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/sidebar"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <SidebarPreview />
    </ComponentPage>
  )
}
