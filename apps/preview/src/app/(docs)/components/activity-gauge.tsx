// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/activity-gauge.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { activityGaugePlayground } from '@/docs/playgrounds/charts/activity-gauge'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ActivityGaugeExamples } from '@/examples/charts/activity-gauge-examples'
import { ActivityGaugeShowcase } from '@/examples/charts/activity-gauge-showcase'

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
