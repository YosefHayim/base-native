import copy from '@/copy/tab-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { TabBarPreview } from '@/pages/tab-bar-preview'
import { TabBarShowcase } from '@/pages/tab-bar-showcase'

export function TabBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tab-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TabBarShowcase />}
      title={copy.title}
    >
      <TabBarPreview />
    </ComponentPage>
  )
}
