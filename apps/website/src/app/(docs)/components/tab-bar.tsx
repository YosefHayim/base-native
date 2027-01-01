// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TabBarExamples } from '@/components/navigation/tab-bar/examples'
import { tabBarPlayground } from '@/components/navigation/tab-bar/playground'
import { TabBarShowcase } from '@/components/navigation/tab-bar/showcase'
import copy from '@/components/navigation/tab-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tab-bar',
    copy.description,
  )
}

export default function TabBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tabBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TabBarShowcase />}
      title={copy.title}
    >
      <TabBarExamples />
    </ComponentPage>
  )
}
