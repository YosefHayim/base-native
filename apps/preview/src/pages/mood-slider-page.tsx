import copy from '@/copy/mood-slider.json'
import { ComponentPage } from '@/docs/component-page'
import { MoodSliderPreview } from '@/pages/mood-slider-preview'
import { MoodSliderShowcase } from '@/pages/mood-slider-showcase'

export function MoodSliderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/mood-slider"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoodSliderShowcase />}
      title={copy.title}
    >
      <MoodSliderPreview />
    </ComponentPage>
  )
}
