import copy from '@/copy/pie-chart.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { PieChartPreview } from '@/pages/pie-chart-preview'

export function PieChartPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pie-chart"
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
      <PieChartPreview />
    </ComponentPage>
  )
}
