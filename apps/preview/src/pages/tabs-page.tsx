import copy from '@/copy/tabs.json'
import { ComponentPage } from '@/docs/component-page'
import { TabsPreview } from '@/pages/tabs-preview'

export function TabsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tabs"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <TabsPreview />
    </ComponentPage>
  )
}
