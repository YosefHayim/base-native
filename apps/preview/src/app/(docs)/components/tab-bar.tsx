// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tab-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tabBarPlayground } from '@/docs/playgrounds/navigation/tab-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TabBarExamples } from '@/examples/navigation/tab-bar-examples'
import { TabBarShowcase } from '@/examples/navigation/tab-bar-showcase'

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
