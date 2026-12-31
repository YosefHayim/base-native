// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/tabs.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tabsPlayground } from '@/docs/playgrounds/navigation/tabs'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TabsExamples } from '@/examples/navigation/tabs-examples'
import { TabsShowcase } from '@/examples/navigation/tabs-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/tabs', copy.description)
}

export default function TabsPage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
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
