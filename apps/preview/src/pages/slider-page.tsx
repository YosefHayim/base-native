import copy from '@/copy/slider.json'
import { ComponentPage } from '@/docs/component-page'
import { SliderPreview } from '@/pages/slider-preview'
import { SliderShowcase } from '@/pages/slider-showcase'

export function SliderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/slider"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SliderShowcase />}
      title={copy.title}
    >
      <SliderPreview />
    </ComponentPage>
  )
}
