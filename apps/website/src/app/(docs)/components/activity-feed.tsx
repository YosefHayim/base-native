// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ActivityFeedExamples } from '@/components/lists-and-tables/activity-feed/examples'
import { activityFeedPlayground } from '@/components/lists-and-tables/activity-feed/playground'
import { ActivityFeedShowcase } from '@/components/lists-and-tables/activity-feed/showcase'
import copy from '@/components/lists-and-tables/activity-feed/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
