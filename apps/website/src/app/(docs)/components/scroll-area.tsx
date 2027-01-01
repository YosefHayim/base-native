// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ScrollAreaExamples } from '@/components/layout/scroll-area/examples'
import { scrollAreaPlayground } from '@/components/layout/scroll-area/playground'
import { ScrollAreaShowcase } from '@/components/layout/scroll-area/showcase'
import copy from '@/components/layout/scroll-area/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-area',
    copy.description,
  )
}

export default function ScrollAreaPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollAreaPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollAreaShowcase />}
      title={copy.title}
    >
      <ScrollAreaExamples />
    </ComponentPage>
  )
}
