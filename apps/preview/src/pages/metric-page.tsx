import copy from '@/copy/metric.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MetricPreview } from '@/pages/metric-preview'

export function MetricPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/metric"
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
      <MetricPreview />
    </ComponentPage>
  )
}
