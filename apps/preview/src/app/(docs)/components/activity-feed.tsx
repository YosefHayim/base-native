import copy from '@/copy/activity-feed.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { activityFeedPlayground } from '@/docs/playgrounds/activity-feed'
import { ActivityFeedExamples } from '@/pages/activity-feed-examples'
import { ActivityFeedShowcase } from '@/pages/activity-feed-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/activity-feed',
    copy.description,
  )
}

export default function ActivityFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={activityFeedPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActivityFeedShowcase />}
      title={copy.title}
    >
      <ActivityFeedExamples />
    </ComponentPage>
  )
}
