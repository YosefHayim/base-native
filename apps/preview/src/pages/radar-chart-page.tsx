import copy from '@/copy/radar-chart.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { RadarChartPreview } from '@/pages/radar-chart-preview'

export function RadarChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radar-chart"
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
      <RadarChartPreview />
    </ComponentPage>
  )
}
