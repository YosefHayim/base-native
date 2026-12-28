import copy from '@/copy/tabs.json'
import { ComponentPage } from '@/docs/component-page'
import { tabsPlayground } from '@/docs/playgrounds/tabs'
import { TabsPreview } from '@/pages/tabs-preview'
import { TabsShowcase } from '@/pages/tabs-showcase'

export function TabsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tabsPlayground}
      previewPath="/preview/tabs"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TabsShowcase />}
      title={copy.title}
    >
      <TabsPreview />
    </ComponentPage>
  )
}
