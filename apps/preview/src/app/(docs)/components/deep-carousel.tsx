import copy from '@/copy/deep-carousel.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { deepCarouselPlayground } from '@/docs/playgrounds/deep-carousel'
import { DeepCarouselPreview } from '@/pages/deep-carousel-preview'
import { DeepCarouselShowcase } from '@/pages/deep-carousel-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/deep-carousel',
    copy.description,
  )
}

export default function DeepCarouselPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={deepCarouselPlayground}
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
