import copy from '@/copy/tab-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tabBarPlayground } from '@/docs/playgrounds/tab-bar'
import { TabBarExamples } from '@/pages/tab-bar-examples'
import { TabBarShowcase } from '@/pages/tab-bar-showcase'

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
