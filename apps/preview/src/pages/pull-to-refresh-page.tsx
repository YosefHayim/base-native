import copy from '@/copy/pull-to-refresh.json'
import { ComponentPage } from '@/docs/component-page'
import { PullToRefreshPreview } from '@/pages/pull-to-refresh-preview'

export function PullToRefreshPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pull-to-refresh"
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
