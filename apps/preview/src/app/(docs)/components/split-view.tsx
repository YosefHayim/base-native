import copy from '@/copy/split-view.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { splitViewPlayground } from '@/docs/playgrounds/split-view'
import { SplitViewExamples } from '@/pages/split-view-examples'
import { SplitViewShowcase } from '@/pages/split-view-showcase'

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
