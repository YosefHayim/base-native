import copy from '@/copy/activity-feed.json'
import { ComponentPage } from '@/docs/component-page'
import { ActivityFeedPreview } from '@/pages/activity-feed-preview'

export function ActivityFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/activity-feed"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ActivityFeedPreview />
    </ComponentPage>
  )
}
