// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SplitViewExamples } from '@/components/layout/split-view/examples'
import { splitViewPlayground } from '@/components/layout/split-view/playground'
import { SplitViewShowcase } from '@/components/layout/split-view/showcase'
import copy from '@/components/layout/split-view/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
