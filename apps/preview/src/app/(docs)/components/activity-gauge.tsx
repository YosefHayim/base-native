import copy from '@/copy/activity-gauge.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { activityGaugePlayground } from '@/docs/playgrounds/activity-gauge'
import { ActivityGaugeExamples } from '@/pages/activity-gauge-examples'
import { ActivityGaugeShowcase } from '@/pages/activity-gauge-showcase'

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
