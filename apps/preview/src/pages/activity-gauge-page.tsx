import copy from '@/copy/activity-gauge.json'
import { ComponentPage } from '@/docs/component-page'
import { ActivityGaugePreview } from '@/pages/activity-gauge-preview'

export function ActivityGaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/activity-gauge"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ActivityGaugePreview />
    </ComponentPage>
  )
}
