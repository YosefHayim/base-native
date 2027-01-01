// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ActivityGaugeExamples } from '@/components/charts/activity-gauge/examples'
import { activityGaugePlayground } from '@/components/charts/activity-gauge/playground'
import { ActivityGaugeShowcase } from '@/components/charts/activity-gauge/showcase'
import copy from '@/components/charts/activity-gauge/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/activity-gauge',
    copy.description,
  )
}

export default function ActivityGaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={activityGaugePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActivityGaugeShowcase />}
      title={copy.title}
    >
      <ActivityGaugeExamples />
    </ComponentPage>
  )
}
