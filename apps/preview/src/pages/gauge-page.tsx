import copy from '@/copy/gauge.json'
import { ComponentPage } from '@/docs/component-page'
import { gaugePlayground } from '@/docs/playgrounds/gauge'
import { GaugePreview } from '@/pages/gauge-preview'
import { GaugeShowcase } from '@/pages/gauge-showcase'

export function GaugePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={gaugePlayground}
      previewPath="/preview/gauge"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GaugeShowcase />}
      title={copy.title}
    >
      <GaugePreview />
    </ComponentPage>
  )
}
