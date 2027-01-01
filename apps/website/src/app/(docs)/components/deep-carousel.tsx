// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DeepCarouselExamples } from '@/components/layout/deep-carousel/examples'
import { deepCarouselPlayground } from '@/components/layout/deep-carousel/playground'
import { DeepCarouselShowcase } from '@/components/layout/deep-carousel/showcase'
import copy from '@/components/layout/deep-carousel/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
