import copy from '@/copy/tabs.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tabsPlayground } from '@/docs/playgrounds/tabs'
import { TabsExamples } from '@/pages/tabs-examples'
import { TabsShowcase } from '@/pages/tabs-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/tabs', copy.description)
}

export default function TabsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tabsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TabsShowcase />}
      title={copy.title}
    >
      <TabsExamples />
    </ComponentPage>
  )
}
