import { ComponentPage } from '@/docs/component-page'
import { TabsPreview } from '@/pages/tabs-preview'

import copy from '@/copy/tabs.json'

export function TabsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/tabs"
      title={copy.title}
    >
      <TabsPreview />
    </ComponentPage>
  )
}
