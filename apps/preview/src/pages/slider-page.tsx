import copy from '@/copy/slider.json'
import { ComponentPage } from '@/docs/component-page'
import { SliderPreview } from '@/pages/slider-preview'

export function SliderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/slider"
      title={copy.title}
    >
      <SliderPreview />
    </ComponentPage>
  )
}
