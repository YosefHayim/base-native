import copy from '@/copy/chart.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ChartPreview } from '@/pages/chart-preview'

export function ChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/chart"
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
      <ChartPreview />
    </ComponentPage>
  )
}
