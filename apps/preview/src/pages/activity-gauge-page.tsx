import copy from '@/copy/activity-gauge.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ActivityGaugePreview } from '@/pages/activity-gauge-preview'

export function ActivityGaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/activity-gauge"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <ActivityGaugePreview />
    </ComponentPage>
  )
}
