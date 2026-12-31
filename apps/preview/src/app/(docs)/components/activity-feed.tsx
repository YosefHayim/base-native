// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/activity-feed.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { activityFeedPlayground } from '@/docs/playgrounds/lists-and-tables/activity-feed'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ActivityFeedExamples } from '@/examples/lists-and-tables/activity-feed-examples'
import { ActivityFeedShowcase } from '@/examples/lists-and-tables/activity-feed-showcase'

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
