// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ScrollFadeExamples } from '@/components/layout/scroll-fade/examples'
import { scrollFadePlayground } from '@/components/layout/scroll-fade/playground'
import { ScrollFadeShowcase } from '@/components/layout/scroll-fade/showcase'
import copy from '@/components/layout/scroll-fade/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-fade',
    copy.description,
  )
}

export default function ScrollFadePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollFadePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollFadeShowcase />}
      title={copy.title}
    >
      <ScrollFadeExamples />
    </ComponentPage>
  )
}
