import { ComponentPage } from '@/docs/component-page'
import { SliderPreview } from '@/pages/slider-preview'

import copy from '@/copy/slider.json'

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
