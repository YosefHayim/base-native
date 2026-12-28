import copy from '@/copy/stacked-meter.json'
import { ComponentPage } from '@/docs/component-page'
import { stackedMeterPlayground } from '@/docs/playgrounds/stacked-meter'
import { StackedMeterPreview } from '@/pages/stacked-meter-preview'
import { StackedMeterShowcase } from '@/pages/stacked-meter-showcase'

export function StackedMeterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={stackedMeterPlayground}
      previewPath="/preview/stacked-meter"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StackedMeterShowcase />}
      title={copy.title}
    >
      <StackedMeterPreview />
    </ComponentPage>
  )
}
