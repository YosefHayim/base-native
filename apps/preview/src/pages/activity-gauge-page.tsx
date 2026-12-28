import copy from '@/copy/activity-gauge.json'
import { ComponentPage } from '@/docs/component-page'
import { activityGaugePlayground } from '@/docs/playgrounds/activity-gauge'
import { ActivityGaugePreview } from '@/pages/activity-gauge-preview'
import { ActivityGaugeShowcase } from '@/pages/activity-gauge-showcase'

export function ActivityGaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={activityGaugePlayground}
      previewPath="/preview/activity-gauge"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ActivityGaugeShowcase />}
      title={copy.title}
    >
      <ActivityGaugePreview />
    </ComponentPage>
  )
}
