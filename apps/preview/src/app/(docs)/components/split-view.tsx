// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/split-view.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { splitViewPlayground } from '@/docs/playgrounds/layout/split-view'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SplitViewExamples } from '@/examples/layout/split-view-examples'
import { SplitViewShowcase } from '@/examples/layout/split-view-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/split-view',
    copy.description,
  )
}

export default function SplitViewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={splitViewPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SplitViewShowcase />}
      title={copy.title}
    >
      <SplitViewExamples />
    </ComponentPage>
  )
}
