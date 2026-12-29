import copy from '@/copy/deep-carousel.json'
import { ComponentPage } from '@/docs/component-page'
import { deepCarouselPlayground } from '@/docs/playgrounds/deep-carousel'
import { DeepCarouselPreview } from '@/pages/deep-carousel-preview'
import { DeepCarouselShowcase } from '@/pages/deep-carousel-showcase'

export function DeepCarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={deepCarouselPlayground}
      previewPath="/preview/deep-carousel"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DeepCarouselShowcase />}
      title={copy.title}
    >
      <DeepCarouselPreview />
    </ComponentPage>
  )
}
