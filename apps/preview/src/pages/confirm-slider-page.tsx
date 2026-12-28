import copy from '@/copy/confirm-slider.json'
import { ComponentPage } from '@/docs/component-page'
import { confirmSliderPlayground } from '@/docs/playgrounds/confirm-slider'
import { ConfirmSliderPreview } from '@/pages/confirm-slider-preview'
import { ConfirmSliderShowcase } from '@/pages/confirm-slider-showcase'

export function ConfirmSliderPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={confirmSliderPlayground}
      previewPath="/preview/confirm-slider"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfirmSliderShowcase />}
      title={copy.title}
    >
      <ConfirmSliderPreview />
    </ComponentPage>
  )
}
