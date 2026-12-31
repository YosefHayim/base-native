// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/pull-to-refresh.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { pullToRefreshPlayground } from '@/docs/playgrounds/feedback/pull-to-refresh'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PullToRefreshExamples } from '@/examples/feedback/pull-to-refresh-examples'
import { PullToRefreshShowcase } from '@/examples/feedback/pull-to-refresh-showcase'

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
