import copy from '@/copy/tabs.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TabsPreview } from '@/pages/tabs-preview'

export function TabsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tabs"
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
      <TabsPreview />
    </ComponentPage>
  )
}
