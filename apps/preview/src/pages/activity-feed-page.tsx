import copy from '@/copy/activity-feed.json'
import { ComponentPage } from '@/docs/component-page'
import { activityFeedPlayground } from '@/docs/playgrounds/activity-feed'
import { ActivityFeedPreview } from '@/pages/activity-feed-preview'
import { ActivityFeedShowcase } from '@/pages/activity-feed-showcase'

export function ActivityFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={activityFeedPlayground}
      previewPath="/preview/activity-feed"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActivityFeedShowcase />}
      title={copy.title}
    >
      <ActivityFeedPreview />
    </ComponentPage>
  )
}
