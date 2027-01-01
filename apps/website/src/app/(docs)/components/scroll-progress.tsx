// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ScrollProgressExamples } from '@/components/navigation/scroll-progress/examples'
import { scrollProgressPlayground } from '@/components/navigation/scroll-progress/playground'
import { ScrollProgressShowcase } from '@/components/navigation/scroll-progress/showcase'
import copy from '@/components/navigation/scroll-progress/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/scroll-progress',
    copy.description,
  )
}

export default function ScrollProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollProgressPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollProgressShowcase />}
      title={copy.title}
    >
      <ScrollProgressExamples />
    </ComponentPage>
  )
}
