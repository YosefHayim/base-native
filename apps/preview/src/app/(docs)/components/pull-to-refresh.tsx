import copy from '@/copy/pull-to-refresh.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { pullToRefreshPlayground } from '@/docs/playgrounds/pull-to-refresh'
import { PullToRefreshPreview } from '@/pages/pull-to-refresh-preview'
import { PullToRefreshShowcase } from '@/pages/pull-to-refresh-showcase'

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
      showcase={<PullToRefreshShowcase />}
      description={copy.description}
      playground={pullToRefreshPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <PullToRefreshPreview />
    </ComponentPage>
  )
}
