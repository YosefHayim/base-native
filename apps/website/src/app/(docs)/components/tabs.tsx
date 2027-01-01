// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TabsExamples } from '@/components/navigation/tabs/examples'
import { tabsPlayground } from '@/components/navigation/tabs/playground'
import { TabsShowcase } from '@/components/navigation/tabs/showcase'
import copy from '@/components/navigation/tabs/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
