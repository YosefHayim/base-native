// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/deep-carousel.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { deepCarouselPlayground } from '@/docs/playgrounds/layout/deep-carousel'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DeepCarouselExamples } from '@/examples/layout/deep-carousel-examples'
import { DeepCarouselShowcase } from '@/examples/layout/deep-carousel-showcase'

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
      <DeepCarouselExamples />
    </ComponentPage>
  )
}
