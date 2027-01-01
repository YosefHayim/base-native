// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PullToRefreshExamples } from '@/components/feedback/pull-to-refresh/examples'
import { pullToRefreshPlayground } from '@/components/feedback/pull-to-refresh/playground'
import { PullToRefreshShowcase } from '@/components/feedback/pull-to-refresh/showcase'
import copy from '@/components/feedback/pull-to-refresh/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pull-to-refresh',
    copy.description,
  )
}

export default function PullToRefreshPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pullToRefreshPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PullToRefreshShowcase />}
      title={copy.title}
    >
      <PullToRefreshExamples />
    </ComponentPage>
  )
}
